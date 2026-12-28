DROP INDEX `check_ins_date_unique`;--> statement-breakpoint
CREATE INDEX `check_ins_by_date` ON `check_ins` (`date`);--> statement-breakpoint
CREATE UNIQUE INDEX `check_ins_one_sleep_hours_per_date` ON `check_ins` (`date`) WHERE "check_ins"."sleep_hours" IS NOT NULL;