-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 17, 2026 at 05:37 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `annonces_etudiantes`
--

-- --------------------------------------------------------

--
-- Table structure for table `annonces`
--

CREATE TABLE `annonces` (
  `id` bigint(20) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `description` varchar(2000) DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `price` double DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `category_id` bigint(20) DEFAULT NULL,
  `user_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `annonces`
--

INSERT INTO `annonces` (`id`, `created_at`, `description`, `location`, `price`, `status`, `title`, `category_id`, `user_id`) VALUES
(1, '2026-05-17 15:29:41.000000', 'Cours, exercices corrigés et supports propres pour réviser Java, Spring Boot et les bases du backend.', 'Fès', 120, 'ACTIVE', 'Pack livres Java & Spring Boot', 2, 1),
(2, '2026-05-17 15:29:41.000000', 'Calculatrice en très bon état, idéale pour les cours de maths, statistiques, algorithmique et économie.', 'Fès', 75, 'ACTIVE', 'Calculatrice scientifique rose', 2, 5),
(3, '2026-05-17 15:29:41.000000', 'Chambre calme et lumineuse dans un appartement étudiant, proche des transports et des commerces.', 'Fès', 1800, 'ACTIVE', 'Chambre proche de l’UPF', 1, 3),
(4, '2026-05-17 15:29:41.000000', 'Je propose une aide simple pour comprendre les exercices Java, SQL, Spring Boot et préparation de contrôle.', 'Fès', 50, 'ACTIVE', 'Aide en Java et SQL', 3, 2),
(5, '2026-05-17 15:29:41.000000', 'Place disponible le matin pour covoiturage régulier vers l’université. Horaires flexibles selon les cours.', 'Fès', 15, 'ACTIVE', 'Trajet Fès centre vers UPF', 4, 5),
(6, '2026-05-17 15:29:41.000000', 'Petite imprimante pratique pour imprimer les rapports, fiches de révision et documents de cours.', 'Fès', 350, 'ACTIVE', 'Mini imprimante pour étudiant', 5, 3);

-- --------------------------------------------------------

--
-- Table structure for table `annonce_images`
--

CREATE TABLE `annonce_images` (
  `id` bigint(20) NOT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `annonce_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `annonce_images`
--

INSERT INTO `annonce_images` (`id`, `file_name`, `file_path`, `annonce_id`) VALUES
(1, '58c2fa83-d60b-4d94-857f-fa115015de8e_Screenshot 2026-05-15 122305.png', '/uploads/58c2fa83-d60b-4d94-857f-fa115015de8e_Screenshot 2026-05-15 122305.png', 2),
(2, 'c57c43ef-dcf3-45e3-950d-fea782546687_Chambre-blanche-et-taupe.jpg', '/uploads/c57c43ef-dcf3-45e3-950d-fea782546687_Chambre-blanche-et-taupe.jpg', 3),
(3, 'fc2dac0f-c6a3-42b9-acf5-87fbc0175f40_TBD0603720201.jpg', '/uploads/fc2dac0f-c6a3-42b9-acf5-87fbc0175f40_TBD0603720201.jpg', 6),
(4, '991168c3-7ff9-4b0b-9e6c-97b255bcb419_Java-Spring-Boot.jpg', '/uploads/991168c3-7ff9-4b0b-9e6c-97b255bcb419_Java-Spring-Boot.jpg', 1),
(5, '9c115968-1f7b-48d2-b128-1e0e9d8bd0dc_Screenshot 2026-05-17 160705.png', '/uploads/9c115968-1f7b-48d2-b128-1e0e9d8bd0dc_Screenshot 2026-05-17 160705.png', 5);

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` bigint(20) NOT NULL,
  `name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`) VALUES
(1, 'Logement'),
(2, 'Livres'),
(3, 'Services'),
(4, 'Covoiturage'),
(5, 'Autres');

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` bigint(20) NOT NULL,
  `content` varchar(2000) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `annonce_id` bigint(20) DEFAULT NULL,
  `receiver_id` bigint(20) DEFAULT NULL,
  `sender_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `messages`
--

INSERT INTO `messages` (`id`, `content`, `created_at`, `annonce_id`, `receiver_id`, `sender_id`) VALUES
(1, 'Salut Sara, la chambre proche de l’UPF est toujours disponible ?', '2026-05-17 15:10:00.000000', 3, 3, 5),
(2, 'Oui, elle est toujours disponible. Tu veux venir la voir cette semaine ?', '2026-05-17 15:12:00.000000', 3, 5, 3),
(3, 'Oui parfait, je suis à l’UPF demain après-midi. Ça t’arrange vers 16h ?', '2026-05-17 15:14:00.000000', 3, 3, 5),
(4, 'Oui 16h c’est bon. Je t’envoie l’adresse exacte juste avant.', '2026-05-17 15:15:00.000000', 3, 5, 3);

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `id` bigint(20) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `description` varchar(1500) DEFAULT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `annonce_id` bigint(20) DEFAULT NULL,
  `reported_by` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `nom` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `prenom` varchar(255) DEFAULT NULL,
  `role` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `created_at`, `email`, `nom`, `password`, `prenom`, `role`) VALUES
(1, '2026-05-13 10:51:57.000000', 'dina@test.com', 'Alami', '$2a$10$oMR3RVlSfc/ExKny42.a9eN5O5Bhg6pI5oH9Y834IUBQ1wqv5RHAG', 'Dina', 'USER'),
(2, '2026-05-14 22:33:35.000000', 'yasmine@test.com', 'Benali', '123456', 'Yasmine', 'USER'),
(3, '2026-05-15 00:22:16.000000', 'sara@test.com', 'El Amrani', '$2a$10$vQHGJoUbKgushhRGCij4HurD5NI6OltcAehgNhtit9WfY3XVoZjau', 'Sara', 'USER'),
(4, '2026-05-15 00:41:01.000000', 'admin@test.com', 'Admin', '$2a$10$m2oysJvKv9eUhtwmXyo32e7bskBRgH5SJTcXwLIx3daKAhJ0YqQwS', 'Plateforme', 'ADMIN'),
(5, '2026-05-15 12:16:27.000000', 'lina@test.com', 'Alaoui', '$2a$10$oMR3RVlSfc/ExKny42.a9eN5O5Bhg6pI5oH9Y834IUBQ1wqv5RHAG', 'Lina', 'USER');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `annonces`
--
ALTER TABLE `annonces`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKi7sfvn2rt4wr52soohu0nid0e` (`category_id`),
  ADD KEY `FKl5tjjo6r1bgx3cslk0f1gm1k6` (`user_id`);

--
-- Indexes for table `annonce_images`
--
ALTER TABLE `annonce_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKgmmop32kneepq9dnh4ksd7eh6` (`annonce_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKog9kt42bkamw3aw9mfn71blyk` (`annonce_id`),
  ADD KEY `FKt05r0b6n0iis8u7dfna4xdh73` (`receiver_id`),
  ADD KEY `FK4ui4nnwntodh6wjvck53dbk9m` (`sender_id`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK1gshdn07bqjm2bwvehfw7bhwx` (`annonce_id`),
  ADD KEY `FKc2y86kg4lgldsvpy6h6o0u68w` (`reported_by`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `annonces`
--
ALTER TABLE `annonces`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `annonce_images`
--
ALTER TABLE `annonce_images`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `annonces`
--
ALTER TABLE `annonces`
  ADD CONSTRAINT `FKi7sfvn2rt4wr52soohu0nid0e` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  ADD CONSTRAINT `FKl5tjjo6r1bgx3cslk0f1gm1k6` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `annonce_images`
--
ALTER TABLE `annonce_images`
  ADD CONSTRAINT `FKgmmop32kneepq9dnh4ksd7eh6` FOREIGN KEY (`annonce_id`) REFERENCES `annonces` (`id`);

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `FK4ui4nnwntodh6wjvck53dbk9m` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FKog9kt42bkamw3aw9mfn71blyk` FOREIGN KEY (`annonce_id`) REFERENCES `annonces` (`id`),
  ADD CONSTRAINT `FKt05r0b6n0iis8u7dfna4xdh73` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `FK1gshdn07bqjm2bwvehfw7bhwx` FOREIGN KEY (`annonce_id`) REFERENCES `annonces` (`id`),
  ADD CONSTRAINT `FKc2y86kg4lgldsvpy6h6o0u68w` FOREIGN KEY (`reported_by`) REFERENCES `users` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
