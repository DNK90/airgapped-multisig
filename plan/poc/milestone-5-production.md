# Milestone 5: Production Deployment

**Goal:** Deploy Safe infrastructure to production environment

**Duration:** 1 week

**Status:** 🔲 Not Started

**Prerequisites:** Milestones 1-4 completed and tested

---

## 📋 Overview

Deploy the complete Safe infrastructure with airgapped wallet support to production environment, including security hardening, monitoring, backup, and user onboarding.

---

## ✅ Checklist

### Phase 1: Production Infrastructure Setup

- [ ] **Provision production server**
  - [ ] Cloud provider: AWS/GCP/Azure/DigitalOcean
  - [ ] Specs: 8 vCPU, 32GB RAM, 1TB SSD minimum
  - [ ] OS: Ubuntu 22.04 LTS
  - [ ] Enable firewall
  - [ ] Configure SSH keys

- [ ] **Setup domain and DNS**
  - [ ] Register domain name
  - [ ] Point DNS to server IP
  - [ ] Setup subdomain for API (api.yourdomain.com)
  - [ ] Setup subdomain for UI (safe.yourdomain.com)

- [ ] **Install dependencies**
  ```bash
  # Update system
  sudo apt update && sudo apt upgrade -y
  
  # Install Docker
  curl -fsSL https://get.docker.com -o get-docker.sh
  sudo sh get-docker.sh
  
  # Install Docker Compose
  sudo apt install docker-compose-plugin
  
  # Verify
  docker --version
  docker compose version
  ```

---

### Phase 2: SSL/TLS Configuration

- [ ] **Install Certbot**
  ```bash
  sudo apt install certbot python3-certbot-nginx
  ```

- [ ] **Obtain SSL certificates**
  ```bash
  sudo certbot certonly --nginx -d safe.yourdomain.com -d api.yourdomain.com
  ```

- [ ] **Configure nginx for HTTPS**
  - [ ] Update nginx config in safe-infrastructure
  - [ ] Force HTTPS redirect
  - [ ] Configure SSL settings
  - [ ] Enable HTTP/2

- [ ] **Setup auto-renewal**
  ```bash
  sudo certbot renew --dry-run
  # Add to crontab
  0 0 * * * certbot renew --quiet
  ```

- [ ] **Test SSL configuration**
  - [ ] https://www.ssllabs.com/ssltest/
  - [ ] Should get A+ rating

---

### Phase 3: Production Configuration

- [ ] **Configure environment variables**
  ```bash
  cd safe-infrastructure
  cp .env.sample .env.production
  ```

- [ ] **Production .env settings**
  ```bash
  # Database
  POSTGRES_PASSWORD=<strong-password>
  
  # Django
  DJANGO_SECRET_KEY=<generate-strong-key>
  DJANGO_ALLOWED_HOSTS=safe.yourdomain.com,api.yourdomain.com
  DJANGO_DEBUG=False
  
  # RPC Endpoints (production)
  # Option 1: Ronin Mainnet
  RONIN_MAINNET_NODE=https://api.roninchain.com/rpc
  
  # Option 2: Ethereum Mainnet
  ETHEREUM_MAINNET_NODE=<production-rpc>
  ETHEREUM_TRACING_NODE=<archival-node>
  
  # Additional chains as needed
  ARBITRUM_RPC=<production-rpc>
  OPTIMISM_RPC=<production-rpc>
  POLYGON_RPC=<production-rpc>
  
  # Security
  SECURE_SSL_REDIRECT=True
  SESSION_COOKIE_SECURE=True
  CSRF_COOKIE_SECURE=True
  ```

- [ ] **Review docker-compose for production**
  - [ ] Remove development volumes
  - [ ] Set restart policies: always
  - [ ] Configure resource limits
  - [ ] Setup health checks

---

### Phase 4: Database Configuration

- [ ] **Setup PostgreSQL backups**
  ```bash
  # Backup script
  #!/bin/bash
  docker compose exec -T db pg_dump -U postgres safe_transaction_db | gzip > backup_$(date +%Y%m%d).sql.gz
  ```

- [ ] **Configure automated backups**
  - [ ] Daily backups
  - [ ] Retain 7 daily, 4 weekly, 12 monthly
  - [ ] Store off-site (S3/Cloud Storage)

- [ ] **Setup database monitoring**
  - [ ] Connection pool monitoring
  - [ ] Query performance
  - [ ] Disk space alerts

- [ ] **Test backup restoration**
  ```bash
  # Test restore
  gunzip < backup_20260102.sql.gz | docker compose exec -T db psql -U postgres safe_transaction_db
  ```

---

### Phase 5: Monitoring & Logging

- [ ] **Setup monitoring stack**
  - [ ] Prometheus for metrics
  - [ ] Grafana for dashboards
  - [ ] AlertManager for alerts

- [ ] **Configure service monitoring**
  - [ ] Container health checks
  - [ ] API endpoint monitoring
  - [ ] Database performance
  - [ ] Redis cache stats

- [ ] **Setup log aggregation**
  - [ ] Configure centralized logging
  - [ ] Log rotation
  - [ ] Log retention policy (30 days)

- [ ] **Create dashboards**
  - [ ] System resources (CPU, RAM, Disk)
  - [ ] Service health
  - [ ] API request rates
  - [ ] Error rates
  - [ ] Transaction processing

- [ ] **Configure alerts**
  - [ ] Service down alerts
  - [ ] High error rate (>5%)
  - [ ] Disk space <20%
  - [ ] High CPU/RAM usage
  - [ ] RPC node failures

---

### Phase 6: Security Hardening

- [ ] **Firewall configuration**
  ```bash
  # UFW firewall
  sudo ufw allow 22/tcp    # SSH
  sudo ufw allow 80/tcp    # HTTP
  sudo ufw allow 443/tcp   # HTTPS
  sudo ufw enable
  ```

- [ ] **SSH hardening**
  - [ ] Disable password authentication
  - [ ] Only allow key-based auth
  - [ ] Change default SSH port (optional)
  - [ ] Setup fail2ban

- [ ] **Docker security**
  - [ ] Run containers as non-root
  - [ ] Limit container resources
  - [ ] Network isolation
  - [ ] Scan images for vulnerabilities

- [ ] **Application security**
  - [ ] Enable CORS properly
  - [ ] Configure rate limiting
  - [ ] Setup WAF (optional)
  - [ ] Enable security headers

- [ ] **Secrets management**
  - [ ] Use environment variables
  - [ ] Never commit secrets
  - [ ] Rotate credentials regularly
  - [ ] Use secrets manager (optional)

---

### Phase 7: Deployment

- [ ] **Transfer code to server**
  ```bash
  # On server
  cd /opt
  git clone https://github.com/your-org/safe-infrastructure
  cd safe-infrastructure
  ```

- [ ] **Build and start services**
  ```bash
  # Pull latest images
  docker compose -f docker-compose.prod.yml pull
  
  # Start services
  docker compose -f docker-compose.prod.yml up -d
  ```

- [ ] **Verify all services running**
  ```bash
  docker compose ps
  docker compose logs -f
  ```

- [ ] **Run database migrations**
  ```bash
  docker compose exec txs-web python manage.py migrate
  ```

- [ ] **Create admin user**
  ```bash
  docker compose exec txs-web python manage.py createsuperuser
  ```

---

### Phase 8: Smoke Testing

- [ ] **Test UI access**
  - [ ] Visit https://safe.yourdomain.com
  - [ ] Verify loads correctly
  - [ ] Check SSL certificate
  - [ ] Test responsive design

- [ ] **Test API endpoints**
  ```bash
  curl https://api.yourdomain.com/cfg/api/v1/chains/
  curl https://api.yourdomain.com/api/v1/about/
  curl https://api.yourdomain.com/cgw/health
  ```

- [ ] **Create test Safe**
  - [ ] Use testnet (Ronin Saigon or Ethereum testnet)
  - [ ] Create Safe via UI
  - [ ] Verify indexed by Transaction Service

- [ ] **Test airgapped flow**
  - [ ] Propose transaction
  - [ ] Generate QR code
  - [ ] Sign with Keystone/AirGap
  - [ ] Import signature
  - [ ] Execute transaction

- [ ] **Performance testing**
  - [ ] Page load times < 2s
  - [ ] API response times < 500ms
  - [ ] Handle 100 concurrent users

---

### Phase 9: Backup & Disaster Recovery

- [ ] **Document backup procedures**
  - [ ] Database backup process
  - [ ] Configuration backup
  - [ ] Recovery steps

- [ ] **Setup automated backups**
  - [ ] Database: Daily
  - [ ] Volumes: Daily
  - [ ] Configs: On change
  - [ ] Off-site storage

- [ ] **Test recovery procedures**
  - [ ] Restore from backup
  - [ ] Verify data integrity
  - [ ] Time recovery process

- [ ] **Create runbooks**
  - [ ] Service restart procedures
  - [ ] Database recovery
  - [ ] Disaster recovery plan
  - [ ] Contact escalation

---

### Phase 10: Documentation & Training

- [ ] **Admin documentation**
  - [ ] Server access guide
  - [ ] Service management
  - [ ] Backup procedures
  - [ ] Monitoring guide
  - [ ] Troubleshooting

- [ ] **User documentation**
  - [ ] Getting started guide
  - [ ] How to create Safe
  - [ ] Airgapped signing guide
  - [ ] FAQ
  - [ ] Video tutorials

- [ ] **Train administrators**
  - [ ] Infrastructure overview
  - [ ] Monitoring & alerts
  - [ ] Backup & recovery
  - [ ] Troubleshooting common issues

- [ ] **Train users**
  - [ ] Safe creation
  - [ ] Transaction proposal
  - [ ] Airgapped signing workflow
  - [ ] Best practices

---

### Phase 11: User Onboarding

- [ ] **Prepare onboarding materials**
  - [ ] Welcome email template
  - [ ] Quick start guide
  - [ ] Video walkthrough
  - [ ] Support contact info

- [ ] **Create test accounts**
  - [ ] Demo Safe on testnet
  - [ ] Example transactions
  - [ ] Tutorial flow

- [ ] **Setup support channels**
  - [ ] Email support
  - [ ] Documentation site
  - [ ] FAQ page
  - [ ] (Optional) Discord/Slack

- [ ] **Onboard first users**
  - [ ] Pilot group (5-10 users)
  - [ ] Gather feedback
  - [ ] Iterate improvements

---

### Phase 12: Maintenance Planning

- [ ] **Create maintenance schedule**
  - [ ] Weekly: Review logs, check backups
  - [ ] Monthly: Update dependencies, security patches
  - [ ] Quarterly: Performance review, optimization

- [ ] **Setup update procedures**
  - [ ] Test updates on staging first
  - [ ] Maintenance window notifications
  - [ ] Rollback plan

- [ ] **Monitor blockchain changes**
  - [ ] Network upgrades
  - [ ] Gas price fluctuations
  - [ ] New Safe versions

---

## 📊 Verification Checklist

- [ ] All services running in production
- [ ] SSL/TLS configured correctly
- [ ] Monitoring active
- [ ] Backups automated and tested
- [ ] Security hardened
- [ ] Firewall configured
- [ ] Documentation complete
- [ ] Users trained
- [ ] Support channels ready
- [ ] Disaster recovery tested

---

## 🎯 Success Criteria

- ✅ Production environment live
- ✅ 99.9% uptime target
- ✅ HTTPS enabled (A+ SSL rating)
- ✅ Automated backups working
- ✅ Monitoring dashboards active
- ✅ Alerts configured and tested
- ✅ Security audit passed
- ✅ Users successfully onboarded
- ✅ Documentation complete
- ✅ Disaster recovery plan tested

---

## 📝 Deliverables

- [ ] **Production environment**
  - All services deployed
  - SSL/TLS configured
  - Monitoring active

- [ ] **Backup system**
  - Automated backups
  - Off-site storage
  - Tested recovery

- [ ] **Documentation**
  - Admin guide
  - User guide
  - Runbooks
  - Video tutorials

- [ ] **Support infrastructure**
  - Support email
  - FAQ page
  - Ticketing system (optional)

---

## ✅ Post-Deployment

- [ ] **Week 1 monitoring**
  - Monitor all metrics closely
  - Address any issues immediately
  - Gather user feedback

- [ ] **Week 2-4 optimization**
  - Performance tuning
  - Address user feedback
  - Improve documentation

- [ ] **Monthly reviews**
  - Usage statistics
  - Performance metrics
  - Security audits
  - Cost optimization

---

## 📚 References

- [Docker Production Best Practices](https://docs.docker.com/config/containers/resource_constraints/)
- [Nginx SSL Configuration](https://ssl-config.mozilla.org/)
- [PostgreSQL Backup Guide](https://www.postgresql.org/docs/current/backup.html)

---

**Status Updated:** `__________`  
**Completed By:** `__________`  
**Production URL:** `__________`

