import java.sql.*;

public class CheckUser {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/comidas_db_comidasregionales?useSSL=false";
        String user = "root";
        String password = "";

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            System.out.println("Connected to the database.");
            String query = "SELECT id_usuario, nombre_usuario, nombre_usuario_login, dni_usuario, estado FROM usuario WHERE dni_usuario = '72010812' OR nombre_usuario_login = 'darko'";
            try (Statement stmt = conn.createStatement();
                    ResultSet rs = stmt.executeQuery(query)) {

                System.out.println("Users found:");
                while (rs.next()) {
                    System.out.printf("ID: %d, Name: %s, Login: %s, DNI: %s, Status: %d%n",
                            rs.getInt("id_usuario"),
                            rs.getString("nombre_usuario"),
                            rs.getString("nombre_usuario_login"),
                            rs.getString("dni_usuario"),
                            rs.getInt("estado"));
                }
            }
        } catch (SQLException e) {
            System.err.println("Error: " + e.getMessage());
        }
    }
}
