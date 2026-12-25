import java.sql.*;

public class FinalCheck {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/comidas_db_comidasregionales?useSSL=false";
        String user = "root";
        String password = "";

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            String query = "SELECT id_usuario, nombre_usuario_login, dni_usuario, estado FROM usuario WHERE dni_usuario = '72010812'";
            try (Statement stmt = conn.createStatement();
                    ResultSet rs = stmt.executeQuery(query)) {

                if (rs.next()) {
                    System.out.println("USER_FOUND_START");
                    System.out.println("ID: " + rs.getInt("id_usuario"));
                    System.out.println("Login: " + rs.getString("nombre_usuario_login"));
                    System.out.println("DNI: " + rs.getString("dni_usuario"));
                    System.out.println("Status: " + rs.getInt("estado"));
                    System.out.println("USER_FOUND_END");
                } else {
                    System.out.println("USER_NOT_FOUND");
                }
            }
        } catch (SQLException e) {
            System.err.println("Error: " + e.getMessage());
        }
    }
}
