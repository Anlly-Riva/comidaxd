import java.sql.*;

public class ListDBs {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/?useSSL=false";
        String user = "root";
        String password = "";

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            ResultSet rs = conn.getMetaData().getCatalogs();
            System.out.println("Databases:");
            while (rs.next()) {
                System.out.println("- " + rs.getString(1));
            }
        } catch (SQLException e) {
            System.err.println("Error: " + e.getMessage());
        }
    }
}
