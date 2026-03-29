/*
  # Create webhook logs and login attempts tables for hybrid authentication system

  1. New Tables
    - `webhook_logs`
      - `id` (uuid, primary key) - Unique identifier for each webhook event
      - `event_type` (text) - Type of webhook event (e.g., order.created, payment.succeeded)
      - `payload` (jsonb) - Full webhook payload data
      - `processed` (boolean, default: false) - Whether the webhook has been successfully processed
      - `error_message` (text, nullable) - Error message if processing failed
      - `created_at` (timestamptz) - When the webhook was received
      - `processed_at` (timestamptz, nullable) - When the webhook was successfully processed
    
    - `login_attempts`
      - `id` (uuid, primary key) - Unique identifier for each login attempt
      - `email` (text) - Email address used for login attempt
      - `success` (boolean) - Whether the login was successful
      - `has_systeme_contact` (boolean) - Whether a contact exists in systeme.io
      - `has_course_enrollment` (boolean) - Whether user is enrolled in the course
      - `ip_address` (text, nullable) - IP address of the login attempt
      - `user_agent` (text, nullable) - User agent string from the browser
      - `error_message` (text, nullable) - Error message if login failed
      - `created_at` (timestamptz) - When the login attempt occurred

  2. Security
    - Enable RLS on both tables
    - No public access policies (admin/service role only)
    - These tables are for logging and monitoring purposes only

  3. Indexes
    - Index on webhook_logs.processed for efficient querying of unprocessed webhooks
    - Index on webhook_logs.event_type for filtering by event type
    - Index on login_attempts.email for security analysis
    - Index on login_attempts.created_at for time-based queries
*/

CREATE TABLE IF NOT EXISTS webhook_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  payload jsonb NOT NULL,
  processed boolean DEFAULT false,
  error_message text,
  created_at timestamptz DEFAULT now(),
  processed_at timestamptz
);

ALTER TABLE webhook_logs ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_webhook_logs_processed ON webhook_logs(processed);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_event_type ON webhook_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_created_at ON webhook_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS login_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  success boolean NOT NULL,
  has_systeme_contact boolean DEFAULT false,
  has_course_enrollment boolean DEFAULT false,
  ip_address text,
  user_agent text,
  error_message text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE login_attempts ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_login_attempts_email ON login_attempts(email);
CREATE INDEX IF NOT EXISTS idx_login_attempts_created_at ON login_attempts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_login_attempts_success ON login_attempts(success);
