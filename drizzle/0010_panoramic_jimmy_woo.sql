CREATE TABLE `adminLoginAttempts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`username` varchar(100) NOT NULL,
	`ipAddress` varchar(45) NOT NULL,
	`userAgent` text,
	`success` boolean NOT NULL,
	`failureReason` varchar(255),
	`attemptedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `adminLoginAttempts_id` PRIMARY KEY(`id`)
);
