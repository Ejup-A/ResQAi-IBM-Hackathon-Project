package com.codewithjupi.RESQAI.config;

import com.codewithjupi.RESQAI.entity.Responder;
import com.codewithjupi.RESQAI.entity.User;
import com.codewithjupi.RESQAI.repository.ResponderRepository;
import com.codewithjupi.RESQAI.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ResponderRepository responderRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedDefaultUsers();
        seedResponderProfiles();
    }

    private void seedDefaultUsers() {
        if (userRepository.count() > 0) {
            log.info("Database already contains users. Skipping user seeding.");
            return;
        }

        log.info("Seeding default users...");

        User admin = User.builder()
                .username("admin")
                .email("admin@resqai.com")
                .password(passwordEncoder.encode("admin123"))
                .fullName("System Administrator")
                .phoneNumber("+1234567890")
                .role(User.UserRole.ADMIN)
                .active(true)
                .build();
        userRepository.save(admin);
        log.info("Created ADMIN user: admin / admin123");

        User coordinator = User.builder()
                .username("coordinator")
                .email("coordinator@resqai.com")
                .password(passwordEncoder.encode("coord123"))
                .fullName("Emergency Coordinator")
                .phoneNumber("+1234567891")
                .role(User.UserRole.COORDINATOR)
                .active(true)
                .build();
        userRepository.save(coordinator);
        log.info("Created COORDINATOR user: coordinator / coord123");

        User responder = User.builder()
                .username("responder")
                .email("responder@resqai.com")
                .password(passwordEncoder.encode("responder123"))
                .fullName("Emergency Responder")
                .phoneNumber("+1234567892")
                .role(User.UserRole.RESPONDER)
                .active(true)
                .build();
        userRepository.save(responder);
        log.info("Created RESPONDER user: responder / responder123");

        User citizen = User.builder()
                .username("citizen")
                .email("citizen@resqai.com")
                .password(passwordEncoder.encode("citizen123"))
                .fullName("Test Citizen")
                .phoneNumber("+1234567893")
                .role(User.UserRole.CITIZEN)
                .active(true)
                .build();
        userRepository.save(citizen);
        log.info("Created CITIZEN user: citizen / citizen123");

        log.info("Default users seeded successfully!");
    }

    private void seedResponderProfiles() {
        userRepository.findByUsername("responder").ifPresent(user -> {
            if (responderRepository.findByUserId(user.getId()).isPresent()) {
                return;
            }
            Responder profile = Responder.builder()
                    .name(user.getFullName())
                    .type(Responder.ResponderType.RESCUE_TEAM)
                    .contactNumber(user.getPhoneNumber())
                    .vehicleId("UNIT-001")
                    .status(Responder.AvailabilityStatus.AVAILABLE)
                    .capacityLimit(5)
                    .currentLoad(0)
                    .currentLocation("HQ - Ready for dispatch")
                    .user(user)
                    .build();
            Responder saved = responderRepository.save(profile);
            user.setResponder(saved);
            userRepository.save(user);
            log.info("Linked responder profile to user: responder");
        });

        userRepository.findByUsername("admin").ifPresent(user -> {
            if (responderRepository.findByUserId(user.getId()).isEmpty()) {
                Responder adminUnit = Responder.builder()
                        .name("Admin Quick Response")
                        .type(Responder.ResponderType.MEDICAL_TEAM)
                        .contactNumber(user.getPhoneNumber())
                        .vehicleId("ADMIN-01")
                        .status(Responder.AvailabilityStatus.AVAILABLE)
                        .capacityLimit(10)
                        .currentLoad(0)
                        .currentLocation("Command Center")
                        .user(user)
                        .build();
                Responder saved = responderRepository.save(adminUnit);
                user.setResponder(saved);
                userRepository.save(user);
                log.info("Linked admin responder profile for demo assignments");
            }
        });
    }
}
