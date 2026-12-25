import java.sql.*;

public class CheckAdmins {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/comidas_db_comidasregionales?useSSL=false";
        String user = "root";
        String password = "";

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            System.out.println("Connected to the database.");
            String query = "SELECT id_superadmin, email, nombres, password, rol, estado FROM super_admins";
            try (Statement stmt = conn.createStatement();
                    ResultSet rs = stmt.executeQuery(query)) {

                System.out.println("Admins found:");
                while (rs.next()) {
                    System.out.printf("ID: %d, Email: %s, Name: %s, Hash: %s, Role: %s, Status: %d%n",
                            rs.getInt("id_superadmin"),
                            rs.getString("email"),
                            rs.getString("nombres"),
                            rs.getString("password"),
                            rs.getString("rol"),
                            rs.getInt("estado"));
                }
            }
        } catch (SQLException e) {
            System.err.println("Error: " + e.getMessage());
        }
    }
}
