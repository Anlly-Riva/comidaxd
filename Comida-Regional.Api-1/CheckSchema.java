import java.sql.*;

public class CheckSchema {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/comidas_db_comidasregionales?useSSL=false";
        String user = "root";
        String password = "";

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            DatabaseMetaData metaData = conn.getMetaData();

            System.out.println("--- Table: usuario ---");
            printColumns(metaData, "usuario");

            System.out.println("\n--- Table: sucursales ---");
            printColumns(metaData, "sucursales");

        } catch (SQLException e) {
            System.err.println("Error: " + e.getMessage());
        }
    }

    private static void printColumns(DatabaseMetaData metaData, String tableName) throws SQLException {
        try (ResultSet rs = metaData.getColumns(null, null, tableName, null)) {
            while (rs.next()) {
                System.out.printf("Column: %s, Type: %s%n", rs.getString("COLUMN_NAME"), rs.getString("TYPE_NAME"));
            }
        }
    }
}
