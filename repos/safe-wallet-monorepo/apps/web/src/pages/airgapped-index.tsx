/**
 * Airgapped Signing - Pages Index
 *
 * URL: /airgapped-index
 *
 * Central hub for airgapped multisig workflow
 */

import type { NextPage } from 'next'
import { useRouter } from 'next/router'
import {
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Container,
  Grid,
  Box,
  Chip,
  Paper,
} from '@mui/material'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner'
import CollectionsIcon from '@mui/icons-material/Collections'
import BuildIcon from '@mui/icons-material/Build'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'

interface TestPage {
  title: string
  href: string
  icon: React.ReactNode
  description: string
  features: string[]
  status: 'complete' | 'in-progress' | 'planned'
  recommended?: boolean
}

const TEST_PAGES: TestPage[] = [
  {
    title: 'Create Safe',
    href: '/create-safe-poc',
    icon: <CheckCircleIcon sx={{ fontSize: 48, color: '#12FF80' }} />,
    description: 'Create a new Safe wallet on Ronin Saigon Testnet',
    features: [
      'Connect to Ronin Saigon',
      'Configure owners and threshold',
      'Deploy Safe via ProxyFactory',
      'Get Safe address instantly',
    ],
    status: 'complete',
    recommended: true,
  },
  {
    title: 'Transaction Builder',
    href: '/airgapped-builder',
    icon: <BuildIcon sx={{ fontSize: 48 }} />,
    description: 'Build Safe transactions and generate QR codes',
    features: [
      'Simple ETH transfers',
      'Contract interactions with ABI',
      'Dynamic parameter inputs',
      'Generate transaction QR codes',
    ],
    status: 'complete',
    recommended: true,
  },
  {
    title: 'Transaction Scanner',
    href: '/airgapped-scanner',
    icon: <QrCodeScannerIcon sx={{ fontSize: 48 }} />,
    description: 'Sign transactions using connected wallet',
    features: [
      'Scan transaction QR codes',
      'Connect Ronin Wallet / MetaMask',
      'Sign with EIP712',
      'Generate signature QR codes',
    ],
    status: 'complete',
    recommended: true,
  },
  {
    title: 'Signature Collector',
    href: '/airgapped-collector',
    icon: <CollectionsIcon sx={{ fontSize: 48 }} />,
    description: 'Collect signatures and execute Safe transactions',
    features: [
      'Collect multiple signatures',
      'Verify signatures on-chain',
      'Check Safe owners',
      'Execute Safe transactions',
    ],
    status: 'complete',
    recommended: true,
  },
]

const AirgappedIndexPage: NextPage = () => {
  const router = useRouter()

  const handleNavigate = (href: string) => {
    router.push(href)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete':
        return 'success'
      case 'in-progress':
        return 'warning'
      case 'planned':
        return 'default'
      default:
        return 'default'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'complete':
        return 'Complete'
      case 'in-progress':
        return 'In Progress'
      case 'planned':
        return 'Planned'
      default:
        return status
    }
  }

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Header */}
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <CheckCircleIcon sx={{ fontSize: 64, color: '#12FF80', mr: 2 }} />
          <Typography variant="h2" component="h1" fontWeight="bold">
            Safe Airgapped Multisig
          </Typography>
        </Box>
        <Typography variant="h5" color="text.secondary" gutterBottom>
          Ronin Network Workflow
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2, maxWidth: 800, mx: 'auto' }}>
          Complete workflow for creating and executing Safe multisig transactions on Ronin Network.
          Build transactions, sign airgapped, collect signatures, and execute on-chain.
        </Typography>
      </Box>

      {/* Workflow Pages Grid */}
      <Grid container spacing={3}>
        {TEST_PAGES.map((page) => (
          <Grid item xs={12} md={6} key={page.href}>
            <Card
              elevation={page.recommended ? 8 : 2}
              sx={{
                height: '100%',
                position: 'relative',
                transition: 'all 0.3s ease',
                border: page.recommended ? '3px solid' : 'none',
                borderColor: 'primary.main',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: 8,
                },
              }}
            >
              {page.recommended && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    bgcolor: 'primary.main',
                    color: 'white',
                    px: 2,
                    py: 0.5,
                    borderRadius: 1,
                    fontWeight: 'bold',
                    fontSize: '0.875rem',
                    boxShadow: 2,
                    zIndex: 1,
                  }}
                >
                  ⭐ RECOMMENDED
                </Box>
              )}

              <CardActionArea onClick={() => handleNavigate(page.href)} sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  {/* Icon & Title */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box
                      sx={{
                        color: 'primary.main',
                        mr: 2,
                        p: 1,
                        bgcolor: 'primary.lighter',
                        borderRadius: 2,
                      }}
                    >
                      {page.icon}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h5" component="h2" fontWeight="bold" gutterBottom>
                        {page.title}
                      </Typography>
                      <Chip
                        label={getStatusLabel(page.status)}
                        color={getStatusColor(page.status)}
                        size="small"
                        icon={page.status === 'complete' ? <CheckCircleIcon /> : undefined}
                      />
                    </Box>
                  </Box>

                  {/* Description */}
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                    {page.description}
                  </Typography>

                  {/* Features */}
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Features:
                    </Typography>
                    <Box component="ul" sx={{ m: 0, pl: 2 }}>
                      {page.features.map((feature, index) => (
                        <Typography
                          component="li"
                          key={index}
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          {feature}
                        </Typography>
                      ))}
                    </Box>
                  </Box>

                  {/* Click hint */}
                  <Box
                    sx={{
                      mt: 2,
                      pt: 2,
                      borderTop: '1px solid',
                      borderColor: 'divider',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Typography variant="body2" color="primary.main" fontWeight="bold">
                      Click to open →
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                      {page.href}
                    </Typography>
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Start Guide */}
      <Paper elevation={2} sx={{ mt: 6, p: 4, bgcolor: 'background.default' }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          🚀 Quick Start Guide
        </Typography>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} md={4}>
            <Box>
              <Typography variant="h6" color="primary.main" gutterBottom>
                1️⃣ Start Here
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Begin with the <strong>Complete Workflow Test</strong> to see the full end-to-end flow in
                action. It includes transaction generation, signature collection, and submission.
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box>
              <Typography variant="h6" color="primary.main" gutterBottom>
                2️⃣ Build Transactions
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Use the <strong>Transaction Builder</strong> to create custom transactions. Supports both
                simple ETH transfers and complex contract interactions.
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box>
              <Typography variant="h6" color="primary.main" gutterBottom>
                3️⃣ Test Components
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Explore individual components with <strong>QR Scanner</strong> and{' '}
                <strong>Signature Collector</strong> to test specific functionality in isolation.
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Footer Info */}
      <Box sx={{ mt: 6, textAlign: 'center', color: 'text.secondary' }}>
        <Typography variant="body2">
          Safe Multisig Airgapped Signing • Updated January 3, 2026
        </Typography>
      </Box>
    </Container>
  )
}

export default AirgappedIndexPage

