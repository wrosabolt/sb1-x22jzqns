/*
  # Remove unused app_users table

  1. Changes
    - Drop the `app_users` table which is not used by the application
    - This table was not created by any migration in the project
    - All user data is properly stored in `user_licenses` table
  
  2. Notes
    - Safe to remove as no application code references this table
    - No foreign key constraints to worry about
*/

DROP TABLE IF EXISTS app_users CASCADE;
