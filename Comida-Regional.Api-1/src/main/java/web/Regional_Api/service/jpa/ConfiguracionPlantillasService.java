package web.Regional_Api.service.jpa;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import web.Regional_Api.entity.IConfiguracionPlantillasRepository;
import web.Regional_Api.entity.ConfiguracionPlantillas;
import web.Regional_Api.service.IConfiguracionPlantillasService;
import java.util.Optional;

@Service
public class ConfiguracionPlantillasService implements IConfiguracionPlantillasService {
    
    @Autowired
    private IConfiguracionPlantillasRepository repository;
    
    @Override
    public ConfiguracionPlantillas obtenerPorSucursal(Long idSucursal) {
        Optional<ConfiguracionPlantillas> config = repository.findByIdSucursal(idSucursal);
        
        if (config.isPresent()) {
            return config.get();
        } else {
            // Auto-crear configuración por defecto si no existe
            ConfiguracionPlantillas nuevaConfig = new ConfiguracionPlantillas(idSucursal);
            return repository.save(nuevaConfig);
        }
    }
    
    @Override
    public ConfiguracionPlantillas guardar(ConfiguracionPlantillas config) {
        return repository.save(config);
    }
    
    @Override
    public ConfiguracionPlantillas actualizar(Long idConfiguracion, ConfiguracionPlantillas configActualizada) {
        Optional<ConfiguracionPlantillas> configExistente = repository.findById(idConfiguracion);
        
        if (configExistente.isPresent()) {
            ConfiguracionPlantillas config = configExistente.get();
            
            // Actualizar solo los campos que no son nulos
            if (configActualizada.getColorPrimario() != null) {
                config.setColorPrimario(configActualizada.getColorPrimario());
            }
            if (configActualizada.getColorSecundario() != null) {
                config.setColorSecundario(configActualizada.getColorSecundario());
            }
            if (configActualizada.getColorTexto() != null) {
                config.setColorTexto(configActualizada.getColorTexto());
            }
            if (configActualizada.getNombreEmpresa() != null) {
                config.setNombreEmpresa(configActualizada.getNombreEmpresa());
            }
            if (configActualizada.getRucEmpresa() != null) {
                config.setRucEmpresa(configActualizada.getRucEmpresa());
            }
            if (configActualizada.getDireccionEmpresa() != null) {
                config.setDireccionEmpresa(configActualizada.getDireccionEmpresa());
            }
            if (configActualizada.getTelefonoEmpresa() != null) {
                config.setTelefonoEmpresa(configActualizada.getTelefonoEmpresa());
            }
            if (configActualizada.getEmailEmpresa() != null) {
                config.setEmailEmpresa(configActualizada.getEmailEmpresa());
            }
            if (configActualizada.getMensajeBoleta() != null) {
                config.setMensajeBoleta(configActualizada.getMensajeBoleta());
            }
            if (configActualizada.getMensajePie() != null) {
                config.setMensajePie(configActualizada.getMensajePie());
            }
            if (configActualizada.getAnchoBoleta() != null) {
                config.setAnchoBoleta(configActualizada.getAnchoBoleta());
            }
            if (configActualizada.getMostrarQRBoleta() != null) {
                config.setMostrarQRBoleta(configActualizada.getMostrarQRBoleta());
            }
            if (configActualizada.getMostrarImpuestos() != null) {
                config.setMostrarImpuestos(configActualizada.getMostrarImpuestos());
            }
            if (configActualizada.getMostrarLogo() != null) {
                config.setMostrarLogo(configActualizada.getMostrarLogo());
            }
            if (configActualizada.getMostrarClienteDatos() != null) {
                config.setMostrarClienteDatos(configActualizada.getMostrarClienteDatos());
            }
            if (configActualizada.getObservacionesFactura() != null) {
                config.setObservacionesFactura(configActualizada.getObservacionesFactura());
            }
            
            return repository.save(config);
        }
        
        return null;
    }
    
    @Override
    public void eliminar(Long idConfiguracion) {
        Optional<ConfiguracionPlantillas> config = repository.findById(idConfiguracion);
        if (config.isPresent()) {
            config.get().setDeleted(true);
            repository.save(config.get());
        }
    }
}
