package web.Regional_Api.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.time.ZoneId;
import org.hibernate.annotations.SQLDelete;

@Entity
@Table(name = "historial_impresiones")
@SQLDelete(sql = "UPDATE historial_impresiones SET deleted = true WHERE id_impresion = ?")
public class HistorialImpresiones {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idImpresion;
    
    private Long idVenta;
    private Long idSucursal;
    private Long idUsuario;
    
    @Enumerated(EnumType.STRING)
    private TipoComprobante tipoComprobante;
    
    @Enumerated(EnumType.STRING)
    private TipoExportacion tipoExportacion; // IMPRESION, PDF_DESCARGA
    
    private String nombreImpresora;
    private LocalDateTime fechaImpresion;
    
    private Integer numeroCopiasImpresas;
    
    @Column(columnDefinition = "TEXT")
    private String observaciones;
    
    private boolean deleted = false;
    
    // Constructores
    public HistorialImpresiones() {}
    
    public HistorialImpresiones(Long idVenta, Long idSucursal, Long idUsuario, 
                                TipoComprobante tipoComprobante, TipoExportacion tipoExportacion) {
        this.idVenta = idVenta;
        this.idSucursal = idSucursal;
        this.idUsuario = idUsuario;
        this.tipoComprobante = tipoComprobante;
        this.tipoExportacion = tipoExportacion;
        this.fechaImpresion = LocalDateTime.now(ZoneId.of("America/Lima"));
        this.numeroCopiasImpresas = 1;
    }
    
    // Getters y Setters
    public Long getIdImpresion() {
        return idImpresion;
    }
    
    public void setIdImpresion(Long idImpresion) {
        this.idImpresion = idImpresion;
    }
    
    public Long getIdVenta() {
        return idVenta;
    }
    
    public void setIdVenta(Long idVenta) {
        this.idVenta = idVenta;
    }
    
    public Long getIdSucursal() {
        return idSucursal;
    }
    
    public void setIdSucursal(Long idSucursal) {
        this.idSucursal = idSucursal;
    }
    
    public Long getIdUsuario() {
        return idUsuario;
    }
    
    public void setIdUsuario(Long idUsuario) {
        this.idUsuario = idUsuario;
    }
    
    public TipoComprobante getTipoComprobante() {
        return tipoComprobante;
    }
    
    public void setTipoComprobante(TipoComprobante tipoComprobante) {
        this.tipoComprobante = tipoComprobante;
    }
    
    public TipoExportacion getTipoExportacion() {
        return tipoExportacion;
    }
    
    public void setTipoExportacion(TipoExportacion tipoExportacion) {
        this.tipoExportacion = tipoExportacion;
    }
    
    public String getNombreImpresora() {
        return nombreImpresora;
    }
    
    public void setNombreImpresora(String nombreImpresora) {
        this.nombreImpresora = nombreImpresora;
    }
    
    public LocalDateTime getFechaImpresion() {
        return fechaImpresion;
    }
    
    public void setFechaImpresion(LocalDateTime fechaImpresion) {
        this.fechaImpresion = fechaImpresion;
    }
    
    public Integer getNumeroCopiasImpresas() {
        return numeroCopiasImpresas;
    }
    
    public void setNumeroCopiasImpresas(Integer numeroCopiasImpresas) {
        this.numeroCopiasImpresas = numeroCopiasImpresas;
    }
    
    public String getObservaciones() {
        return observaciones;
    }
    
    public void setObservaciones(String observaciones) {
        this.observaciones = observaciones;
    }
    
    public boolean isDeleted() {
        return deleted;
    }
    
    public void setDeleted(boolean deleted) {
        this.deleted = deleted;
    }
    
    @Override
    public String toString() {
        return "HistorialImpresiones{" +
                "idImpresion=" + idImpresion +
                ", idVenta=" + idVenta +
                ", idSucursal=" + idSucursal +
                ", tipoComprobante=" + tipoComprobante +
                ", tipoExportacion=" + tipoExportacion +
                ", fechaImpresion=" + fechaImpresion +
                '}';
    }
}
