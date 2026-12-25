package web.Regional_Api.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import web.Regional_Api.entity.ConfiguracionPlantillas;
import web.Regional_Api.service.IConfiguracionPlantillasService;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/restful/configuracion-plantillas")
@CrossOrigin(origins = "*")
public class ConfiguracionPlantillasController {
    
    @Autowired
    private IConfiguracionPlantillasService serviceConfiguracion;
    
    @GetMapping("/sucursal/{idSucursal}")
    public ResponseEntity<Map<String, Object>> obtenerPorSucursal(@PathVariable Long idSucursal) {
        try {
            ConfiguracionPlantillas config = serviceConfiguracion.obtenerPorSucursal(idSucursal);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "data", config
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Error al obtener configuración"));
        }
    }
    
    @PostMapping
    public ResponseEntity<Map<String, Object>> crear(@RequestBody ConfiguracionPlantillas configuracion) {
        try {
            if (configuracion.getIdSucursal() == null || configuracion.getIdSucursal() <= 0) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("success", false, "message", "ID de sucursal requerido"));
            }
            
            ConfiguracionPlantillas saved = serviceConfiguracion.guardar(configuracion);
            
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "success", true,
                "message", "Configuración creada correctamente",
                "data", saved
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Error al crear configuración"));
        }
    }
    
    @PutMapping("/{idConfiguracion}")
    public ResponseEntity<Map<String, Object>> actualizar(
            @PathVariable Long idConfiguracion,
            @RequestBody ConfiguracionPlantillas datosActualizados) {
        try {
            ConfiguracionPlantillas updated = serviceConfiguracion.actualizar(idConfiguracion, datosActualizados);
            
            if (updated == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "Configuración no encontrada"));
            }
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Configuración actualizada correctamente",
                "data", updated
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Error al actualizar configuración"));
        }
    }
    
    @DeleteMapping("/{idConfiguracion}")
    public ResponseEntity<Map<String, Object>> eliminar(@PathVariable Long idConfiguracion) {
        try {
            serviceConfiguracion.eliminar(idConfiguracion);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Configuración eliminada correctamente"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("success", false, "message", "Error al eliminar configuración"));
        }
    }
}
