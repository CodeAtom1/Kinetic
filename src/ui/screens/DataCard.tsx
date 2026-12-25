import { useState } from 'react'
import { buildBackupFile, restoreBackup, saveFile } from '../../platform/web/backupFile'
import { Card } from '../components/Card'
import { useGym } from '../gym/GymProvider'

export function DataCard() {
  const { store, active } = useGym()
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState<File>()
  const [busy, setBusy] = useState(false)

  const share = async (file: File) => {
    const result = await saveFile(file)
    setPending(result === 'blocked' ? file : undefined)
    setMessage(result === 'blocked' ? 'Backup ready. Tap "Save backup file".' : result === 'saved' ? `Backup made: ${file.name}` : '')
  }
  const exportBackup = async () => {
    setBusy(true)
    try {
      await share(pending ?? (await buildBackupFile(store)))
    } catch {
      setMessage('Could not make the backup.')
    }
    setBusy(false)
  }
  const importBackup = async (file: File) => {
    const warning = `Replace everything in the app with "${file.name}"? Your current routines, workouts, food diary, yoga and pictures will be deleted.`
    if (!window.confirm(warning + (active ? ' The workout in progress will be discarded.' : ''))) return
    setBusy(true)
    try {
      await restoreBackup(store, await file.text())
      window.location.reload()
    } catch (error) {
      setMessage(`${(error as Error).message} Nothing was changed.`)
      setBusy(false)
    }
  }

  return (
    <Card title="Your data">
      <p className="muted">Everything stays on this phone. Save a backup now and then.</p>
      <div className="two">
        <button className="primary" disabled={busy} onClick={exportBackup}>{pending ? 'Save backup file' : 'Export backup'}</button>
        <label className="secondary file-button">
          Import backup
          <input type="file" accept=".json,application/json" hidden disabled={busy} onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) void importBackup(file)
          }} />
        </label>
      </div>
      {message && <p role="status">{message}</p>}
    </Card>
  )
}
