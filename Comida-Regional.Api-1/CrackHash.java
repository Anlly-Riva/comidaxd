import java.security.MessageDigest;
import java.util.Base64;
import java.nio.charset.StandardCharsets;

public class CrackHash {
    public static void main(String[] args) throws Exception {
        String targetHash = "JAvlGPq9JyTdtvBO6x2llnRI1+gxwIyPqCKAn3THIKk=";
        String[] passwords = { "admin", "123456", "admin123", "password", "superadmin", "root", "12345678",
                "restaurante", "comidas" };

        for (String p : passwords) {
            String hash = hashPassword(p);
            System.out.println("Testing: " + p + " -> " + hash);
            if (hash.equals(targetHash)) {
                System.out.println("MATCH FOUND: " + p);
                return;
            }
        }
        System.out.println("No match found in common passwords.");
    }

    private static String hashPassword(String password) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        byte[] hash = digest.digest(password.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(hash);
    }
}
