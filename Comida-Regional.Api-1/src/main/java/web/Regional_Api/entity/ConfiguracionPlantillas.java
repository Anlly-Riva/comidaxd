package web.Regional_Api.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.SQLDelete;

@Entity
@Table(name = "configuracion_plantillas")
@SQLDelete(sql = "UPDATE configuracion_plantillas SET deleted = true WHERE id_configuracion = ?")
public class ConfiguracionPlantillas {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idConfiguracion;
    
    private Long idSucursal;
    
    // Colores
    private String colorPrimario = "#8B4513"; // Terracotta por defecto
    private String colorSecundario = "#F5DEB3"; // Wheat por defecto
    private String colorTexto = "#333333";
    
    // Fuentes
    private String nombreEmpresa = "COMIDAS REGIONALES";
    private String rucEmpresa = "20602645020";
    private String direccionEmpresa = "Calle Principal #123";
    private String telefonoEmpresa = "(51) 123456789";
    private String emailEmpresa = "contacto@comidasregionales.com";
    
    // Mensajes personalizados
    private String mensajeBoleta = "¡Gracias por su compra!";
    private String mensajePie = "Vuelva pronto";
    
    // Configuración de boleta
    private Integer anchoBoleta = 80; // mm
    private Boolean mostrarQRBoleta = true;
    private Boolean mostrarImpuestos = true;
    
    // Configuración de factura
    private Boolean mostrarLogo = true;
    private Boolean mostrarClienteDatos = true;
    private String observacionesFactura = "Valide el QR en: www.sunat.gob.pe";
    
    private boolean deleted = false;
    
    // Constructores
    public ConfiguracionPlantillas() {}
    
    public ConfiguracionPlantillas(Long idSucursal) {
        this.idSucursal = idSucursal;
    }
    
    // Getters y Setters
    public Long getIdConfiguracion() {
        return idConfiguracion;
    }
    
    public void setIdConfiguracion(Long idConfiguracion) {
        this.idConfiguracion = idConfiguracion;
    }
    
    public Long getIdSucursal() {
        return idSucursal;
    }
    
    public void setIdSucursal(Long idSucursal) {
        this.idSucursal = idSucursal;
    }
    
    public String getColorPrimario() {
        return colorPrimario;
    }
    
    public void setColorPrimario(String colorPrimario) {
        this.colorPrimario = colorPrimario;
    }
    
    public String getColorSecundario() {
        return colorSecundario;
    }
    
    public void setColorSecundario(String colorSecundario) {
        this.colorSecundario = colorSecundario;
    }
    
    public String getColorTexto() {
        return colorTexto;
    }
    
    public void setColorTexto(String colorTexto) {
        this.colorTexto = colorTexto;
    }
    
    public String getNombreEmpresa() {
        return nombreEmpresa;
    }
    
    public void setNombreEmpresa(String nombreEmpresa) {
        this.nombreEmpresa = nombreEmpresa;
    }
    
    public String getRucEmpresa() {
        return rucEmpresa;
    }
    
    public void setRucEmpresa(String rucEmpresa) {
        this.rucEmpresa = rucEmpresa;
    }
    
    public String getDireccionEmpresa() {
        return direccionEmpresa;
    }
    
    public void setDireccionEmpresa(String direccionEmpresa) {
        this.direccionEmpresa = direccionEmpresa;
    }
    
    public String getTelefonoEmpresa() {
        return telefonoEmpresa;
    }
    
    public void setTelefonoEmpresa(String telefonoEmpresa) {
        this.telefonoEmpresa = telefonoEmpresa;
    }
    
    public String getEmailEmpresa() {
        return emailEmpresa;
    }
    
    public void setEmailEmpresa(String emailEmpresa) {
        this.emailEmpresa = emailEmpresa;
    }
    
    public String getMensajeBoleta() {
        return mensajeBoleta;
    }
    
    public void setMensajeBoleta(String mensajeBoleta) {
        this.mensajeBoleta = mensajeBoleta;
    }
    
    public String getMensajePie() {
        return mensajePie;
    }
    
    public void setMensajePie(String mensajePie) {
        this.mensajePie = mensajePie;
    }
    
    public Integer getAnchoBoleta() {
        return anchoBoleta;
    }
    
    public void setAnchoBoleta(Integer anchoBoleta) {
        this.anchoBoleta = anchoBoleta;
    }
    
    public Boolean getMostrarQRBoleta() {
        return mostrarQRBoleta;
    }
    
    public void setMostrarQRBoleta(Boolean mostrarQRBoleta) {
        this.mostrarQRBoleta = mostrarQRBoleta;
    }
    
    public Boolean getMostrarImpuestos() {
        return mostrarImpuestos;
    }
    
    public void setMostrarImpuestos(Boolean mostrarImpuestos) {
        this.mostrarImpuestos = mostrarImpuestos;
    }
    
    public Boolean getMostrarLogo() {
        return mostrarLogo;
    }
    
    public void setMostrarLogo(Boolean mostrarLogo) {
        this.mostrarLogo = mostrarLogo;
    }
    
    public Boolean getMostrarClienteDatos() {
        return mostrarClienteDatos;
    }
    
    public void setMostrarClienteDatos(Boolean mostrarClienteDatos) {
        this.mostrarClienteDatos = mostrarClienteDatos;
    }
    
    public String getObservacionesFactura() {
        return observacionesFactura;
    }
    
    public void setObservacionesFactura(String observacionesFactura) {
        this.observacionesFactura = observacionesFactura;
    }
    
    public boolean isDeleted() {
        return deleted;
    }
    
    public void setDeleted(boolean deleted) {
        this.deleted = deleted;
    }
}
