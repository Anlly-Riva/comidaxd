package web.Regional_Api.service.jpa;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityNotFoundException;
import web.Regional_Api.entity.Ventas;
import web.Regional_Api.entity.MovimientosCaja;
import web.Regional_Api.repository.VentasRepository;
import web.Regional_Api.service.IVentasService;
import web.Regional_Api.service.ISesionesCajaService;
import web.Regional_Api.service.IMovimientosCajaService;

@Service
@Transactional
public class VentasService implements IVentasService {

    @Autowired
    private VentasRepository repoVentas;

    @Autowired
    private ISesionesCajaService serviceSesiones;

    @Autowired
    private IMovimientosCajaService serviceMovimientos;

    // ----------------------------------------------------
    // 🌟 IMPLEMENTACIÓN NUEVA: Buscar Todas
    // ----------------------------------------------------
    @Override
    public List<Ventas> buscarTodas() {
        return repoVentas.findAll();
    }

    // ----------------------------------------------------
    // 1. Registrar Venta (Lógica CRÍTICA - SIMPLIFICADA)
    // ----------------------------------------------------
    @Override
    public Ventas registrarVenta(Ventas venta) {

        // ===== VALIDACIONES CRÍTICAS =====
        if (venta.getIdSucursal() == null || venta.getIdSucursal() <= 0) {
            throw new IllegalArgumentException(
                    "❌ ERROR: La venta requiere una sucursal válida (idSucursal > 0). Recibido: " + venta.getIdSucursal());
        }

        if (venta.getIdUsuario() == null || venta.getIdUsuario() <= 0) {
            throw new IllegalArgumentException(
                    "❌ ERROR: La venta requiere un usuario válido (idUsuario > 0). Recibido: " + venta.getIdUsuario());
        }

        if (venta.getIdPedido() == null || venta.getIdPedido() <= 0) {
            throw new IllegalArgumentException(
                    "❌ ERROR: La venta requiere un pedido válido (idPedido > 0). Recibido: " + venta.getIdPedido());
        }

        if (venta.getIdSesion() == null || venta.getIdSesion() <= 0) {
            throw new IllegalArgumentException(
                    "❌ ERROR: La venta requiere una sesión de caja válida (idSesion > 0). Recibido: " + venta.getIdSesion());
        }

        if (venta.getMontoTotal() == null || venta.getMontoTotal().compareTo(java.math.BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "❌ ERROR: El monto total debe ser mayor a 0. Recibido: " + venta.getMontoTotal());
        }

        // Validar que la Sesión de Caja esté ABIERTA
        serviceSesiones.buscarId(venta.getIdSesion())
                .filter(s -> s.getEstado() == 1)
                .orElseThrow(() -> new RuntimeException(
                        "❌ No se puede registrar la venta. La sesión de caja está cerrada o no existe. idSesion=" + venta.getIdSesion()));

        // Asignar fecha/hora actual
        venta.setFechaVenta(LocalDateTime.now(ZoneId.of("America/Lima")));

        // 🎯 REGISTRAR LA VENTA EN LA BD
        try {
            Ventas ventaGuardada = repoVentas.save(venta);
            System.out.println("✅ Venta registrada exitosamente: ID=" + ventaGuardada.getIdVenta());

            // 🎯 CREAR MOVIMIENTO DE CAJA AUTOMÁTICAMENTE
            try {
                MovimientosCaja movimiento = new MovimientosCaja();
                movimiento.setIdSesion(venta.getIdSesion());
                movimiento.setIdUsuario(venta.getIdUsuario());
                movimiento.setTipoMovimiento(MovimientosCaja.TipoMovimiento.Ingreso);
                movimiento.setConcepto("Venta de Pedido #" + venta.getIdPedido() + " - " + venta.getTipoComprobante());
                movimiento.setMonto(venta.getMontoTotal());
                movimiento.setFechaMovimiento(LocalDateTime.now(ZoneId.of("America/Lima")));

                serviceMovimientos.registrarMovimiento(movimiento);
                System.out.println("✅ Movimiento de caja creado automáticamente: Ingreso S/ " + venta.getMontoTotal());
            } catch (Exception e) {
                System.err.println("⚠️ Error al crear movimiento de caja: " + e.getMessage());
                // No lanzar excepción, permitir que la venta se complete
            }

            return ventaGuardada;
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            // Este error ocurre cuando intentas cobrar un pedido que ya tiene venta
            if (e.getMessage().contains("id_pedido")) {
                throw new web.Regional_Api.exception.PedidoYaPagadoException(
                    "⚠️ Este pedido ya tiene una venta registrada. No puedes cobrar dos veces el mismo pedido.\n\n" +
                    "💡 Solución: Selecciona otro pedido de la lista."
                );
            }
            throw e; // Re-lanzar la excepción si no es del pedido
        }
    }

    // ----------------------------------------------------
    // 2. Buscar todas por Sesión (GET)
    // ----------------------------------------------------
    @Override
    public List<Ventas> buscarTodasPorSesion(Integer idSesion) {
        return repoVentas.findByIdSesion(idSesion);
    }

    @Override
    public List<Ventas> buscarTodasPorSucursal(Integer idSucursal) {
        return repoVentas.findByIdSucursal(idSucursal);
    }

    // ----------------------------------------------------
    // 3. Buscar por ID (GET)
    // ----------------------------------------------------
    @Override
    public Optional<Ventas> buscarId(Integer idVenta) {
        return repoVentas.findById(idVenta);
    }

    // ----------------------------------------------------
    // 4. Anular Venta (Soft Delete)
    // ----------------------------------------------------
    @Override
    public void anularVenta(Integer idVenta) {
        Ventas venta = repoVentas.findById(idVenta)
                .orElseThrow(() -> new EntityNotFoundException("Venta no encontrada."));

        // Aquí se usaría el método deleteById() de JPA para activar el Soft Delete
        repoVentas.deleteById(venta.getIdVenta());
    }

    @Override
    public Ventas modificarVenta(Ventas ventaActualizada) {

        // 1. Validar que la venta exista (esencial para una modificación)
        repoVentas.findById(ventaActualizada.getIdVenta())
                .orElseThrow(() -> new EntityNotFoundException("Venta no encontrada para modificar."));

        // 2. Guardar la actualización. Spring Data JPA detecta el ID existente y
        // ejecuta un UPDATE.
        return repoVentas.save(ventaActualizada);
    }
}