#!/usr/bin/env python
"""
Setup Script for Safe Transaction Service - Ronin Saigon

This script adds deployed Safe contracts to the database so that
safe-transaction-service can index them.

Usage:
    python setup_contracts.py

Or from safe-transaction-service directory:
    python ../safe-deployment/deployments/2021/setup_contracts.py
"""

import os
import sys
import django

# Setup Django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.local")
django.setup()

from safe_transaction_service.history.models import SafeMasterCopy, ProxyFactory

# Ronin Saigon Deployment Info
CHAIN_ID = 2021
NETWORK_NAME = "Ronin Saigon Testnet"
DEPLOYER = "Ronin-Custom-Deployment"

# Contract addresses from deployment
CONTRACTS = {
    "SafeL2": {
        "address": "0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4",
        "version": "1.4.1",
        "block": 44561375,
    },
    "ProxyFactory": {
        "address": "0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92",
        "block": 44561378,
    },
}


def setup_master_copy():
    """Add SafeL2 master copy to database"""
    print(f"\n📦 Setting up SafeL2 Master Copy...")

    safe_contract = CONTRACTS["SafeL2"]

    master_copy, created = SafeMasterCopy.objects.get_or_create(
        address=safe_contract["address"],
        defaults={
            "version": safe_contract["version"],
            "deployer": DEPLOYER,
            "l2": True,
            "initial_block_number": safe_contract["block"],
            "tx_block_number": safe_contract["block"],
        }
    )

    if created:
        print(f"  ✅ Created SafeL2 master copy:")
        print(f"     Address: {master_copy.address}")
        print(f"     Version: {master_copy.version}")
        print(f"     L2: {master_copy.l2}")
        print(f"     Block: {master_copy.tx_block_number}")
    else:
        print(f"  ℹ️  SafeL2 master copy already exists:")
        print(f"     Address: {master_copy.address}")
        print(f"     Version: {master_copy.version}")

    return master_copy


def setup_proxy_factory():
    """Add ProxyFactory to database"""
    print(f"\n🏭 Setting up ProxyFactory...")

    factory_contract = CONTRACTS["ProxyFactory"]

    proxy_factory, created = ProxyFactory.objects.get_or_create(
        address=factory_contract["address"],
        defaults={
            "initial_block_number": factory_contract["block"],
            "tx_block_number": factory_contract["block"],
        }
    )

    if created:
        print(f"  ✅ Created ProxyFactory:")
        print(f"     Address: {proxy_factory.address}")
        print(f"     Block: {proxy_factory.tx_block_number}")
    else:
        print(f"  ℹ️  ProxyFactory already exists:")
        print(f"     Address: {proxy_factory.address}")
        print(f"     Block: {proxy_factory.tx_block_number}")

    return proxy_factory


def main():
    print("=" * 60)
    print("🚀 Safe Transaction Service - Contract Setup")
    print(f"   Network: {NETWORK_NAME}")
    print(f"   Chain ID: {CHAIN_ID}")
    print("=" * 60)

    try:
        # Setup master copy
        master_copy = setup_master_copy()

        # Setup proxy factory
        proxy_factory = setup_proxy_factory()

        print("\n" + "=" * 60)
        print("✅ Setup Complete!")
        print("=" * 60)
        print("\n📝 Next steps:")
        print("  1. Start indexing: python manage.py index_proxy_factories --daemon")
        print("  2. Start web server: python manage.py runserver")
        print("\n  Service will now:")
        print("  - Monitor ProxyFactory for new Safe creations")
        print("  - Auto-discover Safe instances")
        print("  - Index Safe transactions")
        print("\n🔗 Contracts in database:")
        print(f"  - SafeL2: {master_copy.address}")
        print(f"  - ProxyFactory: {proxy_factory.address}")
        print()

    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()

