import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  onCancel: () => void
  isDanger?: boolean
}

export default function ConfirmDialog({
  open, title, message, confirmText = 'Confirm', cancelText = 'Cancel',
  onConfirm, onCancel, isDanger = false,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onCancel}>
      <DialogTitle sx={{ fontWeight: 600, fontSize: '1rem' }}>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ fontSize: '0.875rem' }}>{message}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel} sx={{ textTransform: 'none' }}>{cancelText}</Button>
        <Button onClick={onConfirm} variant="contained" color={isDanger ? 'error' : 'primary'} sx={{ textTransform: 'none' }}>
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
