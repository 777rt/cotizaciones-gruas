CREATE TABLE `system_config` (
  `id` char(36) NOT NULL,
  `key` varchar(255) NOT NULL,
  `value` text NOT NULL,
  `category` varchar(255) NOT NULL,
  `description` varchar(255) NULL,
  PRIMARY KEY (`id`),
  `scope` enum('DEFAULT','USER','COMPANY') NOT NULL,
  `scope_id` int NOT NULL,
  UNIQUE KEY `IDX_system_config_key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
