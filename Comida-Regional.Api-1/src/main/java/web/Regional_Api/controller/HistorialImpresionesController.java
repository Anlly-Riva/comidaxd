package web.Regional_Api.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import web.Regional_Api.entity.HistorialImpresiones;
import web.Regional_Api.service.IHistorialImpresionesService;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/restful/historial-impresiones")
@CrossOrigin(origins = "*")
public class HistorialImpresionesController {
    
    @Autowired
    private IHistorialImpresionesService serviceHistorial;
    
    @GetMapping("/venta/{idVenta}")
    public ResponseEntity<Map<String, Object>> obtenerPorVenta(@PathVariable Long idVenta) {
        try {
            List<HistorialImpresiones> impresiones = serviceHistorial.obtenerPorVenta(idVenta);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", impresiones);
            response.put("total", impresiones.size());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Error al obtener historial"));
        }
    }
    
    @GetMapping("/sucursal/{idSucursal}")
    public ResponseEntity<Map<String, Object>> obtenerPorSucursal(@PathVariable Long idSucursal) {
        try {
            List<HistorialImpresiones> impresiones = serviceHistorial.obtenerPorSucursal(idSucursal);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", impresiones);
            response.put("total", impresiones.size());
            response.put("totalHoy", serviceHistorial.obtenerImpresionesHoy(idSucursal));
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Error al obtener historial"));
        }
    }
    
    @GetMapping("/usuario/{idUsuario}")
    public ResponseEntity<Map<String, Object>> obtenerPorUsuario(@PathVariable Long idUsuario) {
        try {
            List<HistorialImpresiones> impresiones = serviceHistorial.obtenerPorUsuario(idUsuario);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", impresiones);
            response.put("total", impresiones.size());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Error al obtener historial"));
        }
    }
    
    @GetMapping("/rango")
    public ResponseEntity<Map<String, Object>> obtenerPorRango(
            @RequestParam Long idSucursal,
            @RequestParam String fechaInicio,
            @RequestParam String fechaFin) {
        try {
            LocalDateTime inicio = LocalDateTime.parse(fechaInicio);
            LocalDateTime fin = LocalDateTime.parse(fechaFin);
            
            List<HistorialImpresiones> impresiones = serviceHistorial.obtenerPorRangoFechas(idSucursal, inicio, fin);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", impresiones);
            response.put("total", impresiones.size());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("success", false, "message", "Error al obtener historial"));
        }
    }
    
    @GetMapping("/{idImpresion}")
    public ResponseEntity<Map<String, Object>> obtenerPorId(@PathVariable Long idImpresion) {
        try {
            var historial = serviceHistorial.obtenerPorId(idImpresion);
            
            if (historial.isPresent()) {
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "data", historial.get()
                ));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "Historial no encontrado"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Error al obtener historial"));
        }
    }
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> obtenerTodos() {
        try {
            List<HistorialImpresiones> impresiones = serviceHistorial.obtenerTodos();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", impresiones);
            response.put("total", impresiones.size());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Error al obtener historial"));
        }
    }
    
    @DeleteMapping("/{idImpresion}")
    public ResponseEntity<Map<String, Object>> eliminar(@PathVariable Long idImpresion) {
        try {
            serviceHistorial.eliminar(idImpresion);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Historial eliminado correctamente"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Error al eliminar historial"));
        }
    }
}
