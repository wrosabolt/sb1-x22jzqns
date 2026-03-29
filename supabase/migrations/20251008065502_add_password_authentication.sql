/*
  # Add password authentication support

  1. Changes to Tables
    - `user_licenses`
      - Add `password_hash` (text, nullable) - Bcrypt hash of user password
      - Add `password_set_at` (timestamptz, nullable) - When password was last set
      - Add `password_reset_token` (text, nullable) - Token for password reset
      - Add `password_reset_expires` (timestamptz, nullable) - Expiration for reset token
      - Add `temp_password` (text, nullable) - Temporary password sent via email (encrypted)
      - Add `must_change_password` (boolean, default: false) - Require password change on next login

  2. Security Notes
    - Passwords are hashed using bcrypt before storage
    - Temporary passwords are generated for webhook purchases
    - Password reset tokens expire after 24 hours
    - Users with temp passwords must change them on first login

  3. Important
    - Password hashes are stored in user_licenses table
    - This table already has RLS enabled
    - Only service role can write password hashes
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_licenses' AND column_name = 'password_hash'
  ) THEN
    ALTER TABLE user_licenses ADD COLUMN password_hash text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_licenses' AND column_name = 'password_set_at'
  ) THEN
    ALTER TABLE user_licenses ADD COLUMN password_set_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_licenses' AND column_name = 'password_reset_token'
  ) THEN
    ALTER TABLE user_licenses ADD COLUMN password_reset_token text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_licenses' AND column_name = 'password_reset_expires'
  ) THEN
    ALTER TABLE user_licenses ADD COLUMN password_reset_expires timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_licenses' AND column_name = 'temp_password'
  ) THEN
    ALTER TABLE user_licenses ADD COLUMN temp_password text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_licenses' AND column_name = 'must_change_password'
  ) THEN
    ALTER TABLE user_licenses ADD COLUMN must_change_password boolean DEFAULT false;
  END IF;
END $$;
