package web.Regional_Api.service;

import web.Regional_Api.entity.ConfiguracionPlantillas;

public interface IConfiguracionPlantillasService {
    
    ConfiguracionPlantillas obtenerPorSucursal(Long idSucursal);
    
    ConfiguracionPlantillas guardar(ConfiguracionPlantillas configuracion);
    
    ConfiguracionPlantillas actualizar(Long idConfiguracion, ConfiguracionPlantillas datosActualizados);
    
    void eliminar(Long idConfiguracion);
}
