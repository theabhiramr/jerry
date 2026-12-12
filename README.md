# Jerry - Worldbuilding Website

Authors: Shivesh Dunddumalla, Owen Hayes and Abhi Ramachandran

Welcome to Jerry! This is a worldbuilding website written ENTIRELY in Vanilla JS where you can create the alternate history that YOU want.

## Tech Stack

- Vanilla JS
- HTML
- CSS
- NodeJS
- Express
- PostgreSQL

## How to Run (for development)

First copy `.env.example` to `.env`.

There exists a docker compose configuration for Jerry. This can be run with `docker compose up --watch --build` to run in watch mode. This is for active development. If you just want to run it, just do `docker compose up -d`. This sets up a postgres database, bound to the local port 5433 (to prevent conflicts if there is already a running postgres instance, not necessary to expose it). Jerry will be accessible on `localhost:3000`.

## Changelog

v1.0.0 - Initial release (in development)

- Added navigation bar

> Created for CS375 at Drexel University
