package web.Regional_Api.exception;

/**
 * Excepción personalizada para errores de negocio
 */
public class PedidoYaPagadoException extends RuntimeException {
    
    public PedidoYaPagadoException(String mensaje) {
        super(mensaje);
    }

    public PedidoYaPagadoException(String mensaje, Throwable cause) {
        super(mensaje, cause);
    }
}
