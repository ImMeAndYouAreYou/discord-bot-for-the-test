# Overview

This is a Discord bot built with Discord.js v14 that provides a comprehensive system for managing user profiles, digital systems distribution, vouches/testimonials, and a token-based discount economy. The bot operates primarily through slash commands and DM-based workflows, serving as a platform for developers to distribute their digital products and manage customer relationships. The system includes user verification through Roblox integration, role-based permissions, and webhook notifications for external monitoring.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Core Framework
- **Discord.js v14** - Primary Discord API wrapper for bot functionality with slash command support
- **Node.js Runtime** - ES6+ JavaScript execution environment with async/await patterns
- **Event-Driven Architecture** - Asynchronous interaction handling with message collectors and button components

## Data Management
- **JSON File Storage** - Lightweight persistence using structured JSON files for different data types
- **DataManager Class** - Centralized data access layer handling CRUD operations for profiles, systems, vouches, tokens, and blacklists
- **File-Based Separation** - Distinct JSON files for profiles.json, systems.json, vouches.json, tokens.json, and blacklist.json

## Command System
- **Slash Command Handler** - Dynamic command loading from commands directory with automatic registration
- **Permission Layer** - Role-based access control with admin authorization checks
- **Interactive Components** - Button-based confirmations and multi-step workflows

## User Management
- **Profile System** - User registration with Roblox integration for identity verification
- **Blacklist Mechanism** - User restriction system preventing access to bot features
- **Role Progression** - Automated Discord role assignment based on owned systems count

## File Distribution
- **Discord CDN Integration** - File storage using Discord's attachment system for system distribution
- **Ownership Verification** - Profile-based system ownership tracking before file access
- **DM Delivery** - Private message file sharing with metadata tracking

## Token Economy
- **Discount System** - Token-based rewards providing percentage discounts (5%, 10%, 15%, 20% based on system count)
- **Token Management** - Add, remove, reset, and check token operations with admin controls
- **Tier-Based Roles** - Automatic role assignment at 5, 10, 15, and 20 system thresholds

## Interaction Flows
- **DM-Based Workflows** - Profile creation, editing, and system management through private messages
- **Message Collectors** - Time-limited user input collection (5-minute timeouts)
- **Button Interactions** - Confirmation dialogs for critical operations (deletions, system creation)

## Vouch System
- **Developer Testimonials** - User feedback system for two developers (qw0yz and Shamy)
- **Rating System** - 1-5 star ratings with structured feedback collection
- **Pagination** - Multi-page vouch display with developer-specific pages

## Data Validation
- **Roblox API Integration** - User ID validation through Roblox's public API endpoints
- **Input Sanitization** - Message content validation and timeout handling
- **Error Recovery** - Graceful fallbacks for API failures and DM restrictions

# External Dependencies

## Core Libraries
- **discord.js v14.22.1** - Discord API wrapper for bot functionality and slash commands
- **axios v1.11.0** - HTTP client for Roblox API validation and webhook requests

## Discord Services
- **Discord CDN** - File storage and distribution through attachment URLs
- **Discord Gateway** - Real-time event handling for messages and interactions
- **Discord API** - Slash command registration and user management

## Roblox Integration
- **Roblox Users API** - User validation through users.roblox.com/v1/users/{id}
- **Roblox Thumbnails API** - Avatar image retrieval for profile displays

## Webhook Services
- **Profile Creation Webhooks** - External notifications for new user registrations
- **Profile Edit Webhooks** - Change tracking for profile modifications
- **Vouch Webhooks** - External logging of new testimonials

## Environment Configuration
- **DISCORD_TOKEN** - Bot authentication token
- **CLIENT_ID** - Discord application client ID for command registration
- **GUILD_ID** - Optional guild-specific command deployment
- **PROFILE_WEBHOOK** - Webhook URL for profile creation notifications
- **PROFILE_EDIT_WEBHOOK** - Webhook URL for profile modification tracking
- **VOUCH_WEBHOOK** - Webhook URL for vouch submission logging

## Payment Integration
- **BitPay Service** - Payment link generation with configurable profile ID for transaction processing