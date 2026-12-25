import java.sql.*;

public class CheckTables {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/comidas_db_comidasregionales?useSSL=false";
        String user = "root";
        String password = "";

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            System.out.println("--- USERS ---");
            String queryUsers = "SELECT id_usuario, nombre_usuario_login, dni_usuario, estado FROM usuario";
            try (Statement stmt = conn.createStatement();
                    ResultSet rs = stmt.executeQuery(queryUsers)) {
                while (rs.next()) {
                    System.out.printf("ID: %d, Login: %s, DNI: %s, Status: %d%n",
                            rs.getInt("id_usuario"),
                            rs.getString("nombre_usuario_login"),
                            rs.getString("dni_usuario"),
                            rs.getInt("estado"));
                }
            }

            System.out.println("\n--- SUCURSALES ---");
            String querySuc = "SELECT id_sucursal, id_restaurante, nombre_sucursal FROM sucursales";
            try (Statement stmt = conn.createStatement();
                    ResultSet rs = stmt.executeQuery(querySuc)) {
                while (rs.next()) {
                    System.out.printf("ID: %d, RestID: %d, Name: %s%n",
                            rs.getInt("id_sucursal"),
                            rs.getInt("id_restaurante"),
                            rs.getString("nombre_sucursal"));
                }
            }
        } catch (SQLException e) {
            System.err.println("Error: " + e.getMessage());
        }
    }
}
