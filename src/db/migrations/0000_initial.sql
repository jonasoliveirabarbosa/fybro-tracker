CREATE TABLE `activities` (
	`id` text PRIMARY KEY NOT NULL,
	`check_in_id` text NOT NULL,
	`kind` text NOT NULL,
	`exercise_type_id` text,
	`duration_min` integer NOT NULL,
	`intensity` integer NOT NULL,
	FOREIGN KEY (`check_in_id`) REFERENCES `check_ins`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_type_id`) REFERENCES `exercise_types`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "activities_kind" CHECK("activities"."kind" IN ('exercise', 'work')),
	CONSTRAINT "activities_exercise_type" CHECK(("activities"."kind" = 'exercise') = ("activities"."exercise_type_id" IS NOT NULL)),
	CONSTRAINT "activities_duration" CHECK(typeof("activities"."duration_min") = 'integer' AND "activities"."duration_min" > 0),
	CONSTRAINT "activities_intensity" CHECK(typeof("activities"."intensity") = 'integer' AND "activities"."intensity" BETWEEN 0 AND 10)
);
--> statement-breakpoint
CREATE INDEX `activities_check_in_id` ON `activities` (`check_in_id`);--> statement-breakpoint
CREATE INDEX `activities_exercise_type_id` ON `activities` (`exercise_type_id`);--> statement-breakpoint
CREATE TABLE `check_in_pain_areas` (
	`check_in_id` text NOT NULL,
	`area_key` text NOT NULL,
	PRIMARY KEY(`check_in_id`, `area_key`),
	FOREIGN KEY (`check_in_id`) REFERENCES `check_ins`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `check_ins` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`flare` integer DEFAULT false NOT NULL,
	`sleep_hours` real,
	`note` text,
	`created_at` integer NOT NULL,
	`created_utc_offset_min` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`updated_utc_offset_min` integer NOT NULL,
	CONSTRAINT "check_ins_date" CHECK("check_ins"."date" IS date("check_ins"."date")),
	CONSTRAINT "check_ins_flare" CHECK("check_ins"."flare" IN (0, 1)),
	CONSTRAINT "check_ins_sleep_hours" CHECK("check_ins"."sleep_hours" IS NULL OR ("check_ins"."sleep_hours" BETWEEN 0 AND 16 AND "check_ins"."sleep_hours" * 2 = round("check_ins"."sleep_hours" * 2)))
);
--> statement-breakpoint
CREATE INDEX `check_ins_by_date` ON `check_ins` (`date`);--> statement-breakpoint
CREATE UNIQUE INDEX `check_ins_one_sleep_hours_per_date` ON `check_ins` (`date`) WHERE "check_ins"."sleep_hours" IS NOT NULL;--> statement-breakpoint
CREATE TABLE `exercise_types` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL,
	`archived_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `exercise_types_name_key_unique` ON `exercise_types` (`name_key`);--> statement-breakpoint
CREATE TABLE `ratings` (
	`check_in_id` text NOT NULL,
	`symptom_id` text NOT NULL,
	`value` integer NOT NULL,
	PRIMARY KEY(`check_in_id`, `symptom_id`),
	FOREIGN KEY (`check_in_id`) REFERENCES `check_ins`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`symptom_id`) REFERENCES `symptoms`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ratings_value" CHECK(typeof("ratings"."value") = 'integer' AND "ratings"."value" BETWEEN 0 AND 10)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `symptoms` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`built_in` integer NOT NULL,
	`higher_is_better` integer NOT NULL,
	`sort_order` integer NOT NULL,
	`archived_at` integer,
	CONSTRAINT "symptoms_built_in" CHECK("symptoms"."built_in" IN (0, 1)),
	CONSTRAINT "symptoms_higher_is_better" CHECK("symptoms"."higher_is_better" IN (0, 1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `symptoms_key_unique` ON `symptoms` (`key`);