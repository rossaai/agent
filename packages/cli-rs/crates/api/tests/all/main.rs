//! The API client's integration tests, one module per area, linked into one binary. Select an area with
//! `cargo test -p rossa-api --test all <module>::`.

mod api;
mod live;
mod oracle;
mod review;
mod sse;
