# Product Service

**Product Service** is a Fastify-based microservice responsible for serving product-related data and metadata. It interfaces with DocumentDB to retrieve structured product information, and now includes support for the new `/v2/pageType` route — a modern replacement for the legacy PHP-based PageType microservice.

---

## 📦 Features

- Fast, lightweight, and scalable service built on [Fastify](https://www.fastify.io/)
- Connects to **DocumentDB** for high-performance reads
- Exposes RESTful endpoints for product and page-type data
- Now includes `/v3/pageType` route to support PageType microservice migration
- Backward-compatible with existing PageType route structure

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20.1.x
- Access to AWS-hosted **DocumentDB**
- Environment variables configured (see `.env.example`)

### Installation

```bash
git clone https://github.com/carparts-ecom/product-service.git
cd product-service
npm install
