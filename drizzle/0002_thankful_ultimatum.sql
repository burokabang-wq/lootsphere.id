CREATE TABLE `brands` (
	`id` int AUTO_INCREMENT NOT NULL,
	`categoryId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`description` text,
	`logoUrl` text,
	`imageUrl` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`isFeatured` boolean NOT NULL DEFAULT false,
	`displayOrder` int DEFAULT 0,
	`digiflazzBrand` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `brands_id` PRIMARY KEY(`id`),
	CONSTRAINT `brands_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `products` ADD `brandId` int NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_digiflazzSku_unique` UNIQUE(`digiflazzSku`);--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `categoryId`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `imageUrl`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `logoUrl`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `isFeatured`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `digiflazzBrand`;