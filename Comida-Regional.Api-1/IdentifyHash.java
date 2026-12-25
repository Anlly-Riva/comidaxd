import java.security.MessageDigest;
import java.util.Base64;
import java.nio.charset.StandardCharsets;

public class IdentifyHash {
    public static void main(String[] args) throws Exception {
        String targetHash = "73l8gRjwLftklgfdXT+MdiMEjJwGPVMsyVxe16iYpk8=";
        String[] candidates = {
                "al.rivayo@unsm.edu.pe",
                "Admin123",
                "admin123!",
                "admin123.",
                "admin123 ",
                " admin123",
                "admin123\n",
                "admin123\r\n",
                "admin1234",
                "12345678"
        };

        for (String c : candidates) {
            String hash = hashPassword(c);
            System.out.println("Testing [" + c + "] -> " + hash);
            if (hash.equals(targetHash)) {
                System.out.println("MATCH FOUND: [" + c + "]");
                return;
            }
        }
        System.out.println("No match found in candidates.");
    }

    private static String hashPassword(String password) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        byte[] hash = digest.digest(password.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(hash);
    }
}
