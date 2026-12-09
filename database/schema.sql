-- Table for event organizers
CREATE TABLE IF NOT EXISTS organizers (
                                          id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                          name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

-- Table for events
CREATE TABLE IF NOT EXISTS events (
                                      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                      organizer_id INTEGER NOT NULL REFERENCES organizers(id),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    event_date TIMESTAMPTZ NOT NULL,
    max_participants INTEGER NOT NULL CHECK (max_participants > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

-- Table for participants
CREATE TABLE IF NOT EXISTS participants (
                                            id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                            name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

-- Table for event registrations
CREATE TABLE IF NOT EXISTS registrations (
                                             id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                             event_id INTEGER NOT NULL REFERENCES events(id),
    participant_id INTEGER NOT NULL REFERENCES participants(id),
    registered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (event_id, participant_id)
    );

-- Grant permissions to the application user
GRANT SELECT, INSERT, UPDATE
      ON TABLE organizers, events, participants, registrations
          TO catchup_user;

GRANT USAGE ON ALL SEQUENCES IN SCHEMA public
TO catchup_user;