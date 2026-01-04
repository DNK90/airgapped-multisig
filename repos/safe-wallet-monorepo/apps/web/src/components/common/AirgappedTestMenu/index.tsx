/**
 * Airgapped Pages Dropdown
 *
 * Quick navigation to all airgapped multisig workflow pages
 */

import { useState, type ReactElement } from 'react'
import { Button, Menu, MenuItem, ListItemText, ListItemIcon, Divider } from '@mui/material'
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner'
import CollectionsIcon from '@mui/icons-material/Collections'
import BuildIcon from '@mui/icons-material/Build'
import HomeIcon from '@mui/icons-material/Home'
import AddBoxIcon from '@mui/icons-material/AddBox'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import { useRouter } from 'next/router'

const TEST_PAGES = [
  {
    label: 'Index',
    href: '/airgapped-index',
    icon: <HomeIcon fontSize="small" />,
    description: 'Overview of all pages',
  },
  {
    label: 'Create Safe',
    href: '/create-safe-poc',
    icon: <AddBoxIcon fontSize="small" sx={{ color: '#12FF80' }} />,
    description: 'Create new Safe wallet',
  },
  {
    label: 'Transaction Builder',
    href: '/airgapped-builder',
    icon: <BuildIcon fontSize="small" />,
    description: 'Build transactions',
  },
  {
    label: 'Scan QR',
    href: '/airgapped-scanner',
    icon: <QrCodeScannerIcon fontSize="small" />,
    description: 'Sign transactions',
  },
  {
    label: 'QR Collector',
    href: '/airgapped-collector',
    icon: <CollectionsIcon fontSize="small" />,
    description: 'Collect & execute',
  },
]

export const AirgappedTestMenu = (): ReactElement => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const router = useRouter()
  const open = Boolean(anchorEl)

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleNavigate = (href: string) => {
    router.push(href)
    handleClose()
  }

  // Check if we're on any of the test pages
  const isOnTestPage = TEST_PAGES.some((page) => router.pathname === page.href)

  return (
    <>
      <Button
        onClick={handleClick}
        startIcon={<HomeIcon />}
        endIcon={<KeyboardArrowDownIcon />}
        variant={isOnTestPage ? 'contained' : 'outlined'}
        size="small"
        sx={{
          textTransform: 'none',
          minWidth: 120,
          fontWeight: isOnTestPage ? 'bold' : 'normal',
        }}
      >
        Pages
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        slotProps={{
          paper: {
            sx: {
              minWidth: 280,
              mt: 1,
            },
          },
        }}
      >
        <MenuItem disabled sx={{ opacity: 1, cursor: 'default' }}>
          <ListItemText
            primary="Airgapped Signing Tests"
            slotProps={{
              primary: {
                variant: 'caption',
                color: 'text.secondary',
                fontWeight: 'bold',
              },
            }}
          />
        </MenuItem>
        <Divider />

        {TEST_PAGES.map((page) => {
          const isActive = router.pathname === page.href
          return (
            <MenuItem
              key={page.href}
              onClick={() => handleNavigate(page.href)}
              selected={isActive}
              sx={{
                py: 1.5,
                '&.Mui-selected': {
                  backgroundColor: 'action.selected',
                },
              }}
            >
              <ListItemIcon>{page.icon}</ListItemIcon>
              <ListItemText
                primary={page.label}
                secondary={page.description}
                slotProps={{
                  primary: {
                    fontWeight: isActive ? 'bold' : 'normal',
                  },
                  secondary: {
                    variant: 'caption',
                  },
                }}
              />
            </MenuItem>
          )
        })}

        <Divider sx={{ my: 1 }} />

        <MenuItem
          onClick={handleClose}
          sx={{
            justifyContent: 'center',
            fontSize: '0.875rem',
            color: 'text.secondary',
          }}
        >
          Close Menu
        </MenuItem>
      </Menu>
    </>
  )
}

