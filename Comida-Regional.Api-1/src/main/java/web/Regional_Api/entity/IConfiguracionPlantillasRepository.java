package web.Regional_Api.entity;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import web.Regional_Api.entity.ConfiguracionPlantillas;
import java.util.Optional;

@Repository
public interface IConfiguracionPlantillasRepository extends JpaRepository<ConfiguracionPlantillas, Long> {
    
    Optional<ConfiguracionPlantillas> findByIdSucursal(Long idSucursal);
}
