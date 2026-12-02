import { useEffect, useState, type FormEvent } from 'react'
import { Plug } from 'lucide-react'
import { ApplianceCard } from '../components/domain/ApplianceCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { NumberStepper } from '../components/ui/NumberStepper'
import { Skeleton } from '../components/ui/Skeleton'
import { useApp } from '../state/AppContext'
import type { Appliance } from '../types'
import {
  validateApplianceName,
  validateDurationH,
  validatePowerKw,
} from '../lib/validation'

type ApplianceDraft = Pick<Appliance, 'name' | 'powerKw' | 'durationH'>
type FormErrors = Partial<Record<keyof ApplianceDraft, string>>
type ModalState =
  | { type: 'add' }
  | { type: 'edit'; id: string }
  | { type: 'delete'; id: string }
  | null

const emptyDraft: ApplianceDraft = {
  name: '',
  powerKw: 2,
  durationH: 2,
}

export function AppliancesPage() {
  const { state, dispatch, isReady, storageIssue } = useApp()
  const [modal, setModal] = useState<ModalState>(null)
  const [draft, setDraft] = useState<ApplianceDraft>(emptyDraft)
  const [errors, setErrors] = useState<FormErrors>({})
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!successMessage) return
    const timeoutId = window.setTimeout(() => setSuccessMessage(null), 2500)
    return () => window.clearTimeout(timeoutId)
  }, [successMessage])

  const closeModal = () => {
    setModal(null)
    setErrors({})
  }

  const openAddModal = () => {
    setDraft(emptyDraft)
    setErrors({})
    setModal({ type: 'add' })
  }

  const openEditModal = (appliance: Appliance) => {
    setDraft({
      name: appliance.name,
      powerKw: appliance.powerKw,
      durationH: appliance.durationH,
    })
    setErrors({})
    setModal({ type: 'edit', id: appliance.id })
  }

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: FormErrors = {
      name: validateApplianceName(draft.name) ?? undefined,
      powerKw: validatePowerKw(draft.powerKw) ?? undefined,
      durationH: validateDurationH(draft.durationH) ?? undefined,
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    if (modal?.type === 'add') {
      dispatch({
        type: 'addAppliance',
        appliance: {
          id: globalThis.crypto.randomUUID(),
          ...draft,
          enabled: true,
          icon: 'plug',
        },
      })
    } else if (modal?.type === 'edit') {
      const currentAppliance = state.appliances.find(
        (appliance) => appliance.id === modal.id,
      )
      if (!currentAppliance) return

      dispatch({
        type: 'updateAppliance',
        appliance: { ...currentAppliance, ...draft },
      })
    } else {
      return
    }

    closeModal()
    setSuccessMessage('Spotřebič uložen.')
  }

  const deleteAppliance = (id: string) => {
    dispatch({ type: 'removeAppliance', id })
    closeModal()
    setSuccessMessage('Spotřebič smazán.')
  }

  const selectedAppliance =
    modal?.type === 'edit' || modal?.type === 'delete'
      ? state.appliances.find((appliance) => appliance.id === modal.id)
      : undefined
  const selectedApplianceIsMissing =
    (modal?.type === 'edit' || modal?.type === 'delete') &&
    !selectedAppliance

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-medium text-fg-muted">Domácnost</p>
        <h1 className="mt-1 text-2xl leading-7 font-semibold">Spotřebiče</h1>
      </header>

      {successMessage && (
        <Alert type="success" onClose={() => setSuccessMessage(null)}>
          {successMessage}
        </Alert>
      )}

      {storageIssue && (
        <Alert type="error">
          {storageIssue.message}
        </Alert>
      )}

      {!isReady ? (
        <div
          role="status"
          aria-label="Načítají se spotřebiče"
          className="space-y-3"
        >
          <Skeleton className="h-[72px] w-full" />
          <Skeleton className="h-[72px] w-full" />
        </div>
      ) : state.appliances.length === 0 ? (
        <EmptyState
          icon={<Plug size={28} strokeWidth={2} />}
          title="Zatím tu nic není"
          text="Přidej první spotřebič a ukážeme ti, kdy ho pustit."
          action={<Button onClick={openAddModal}>Přidat spotřebič</Button>}
        />
      ) : (
        <section aria-label="Seznam spotřebičů" className="space-y-4">
          <ul className="space-y-3">
            {state.appliances.map((appliance) => (
              <li key={appliance.id}>
                <ApplianceCard
                  appliance={appliance}
                  onToggle={() =>
                    dispatch({ type: 'toggleAppliance', id: appliance.id })
                  }
                  onEdit={() => openEditModal(appliance)}
                  onDelete={() =>
                    setModal({ type: 'delete', id: appliance.id })
                  }
                />
              </li>
            ))}
          </ul>
          <Button onClick={openAddModal}>Přidat spotřebič</Button>
        </section>
      )}

      {modal?.type === 'add' ||
      (modal?.type === 'edit' && selectedAppliance) ? (
        <Modal
          open
          onClose={closeModal}
          title={modal.type === 'add' ? 'Přidat spotřebič' : 'Upravit spotřebič'}
          footer={
            <>
              <Button type="button" variant="ghost" onClick={closeModal}>
                Zrušit
              </Button>
              <Button type="submit" form="appliance-form">
                Uložit
              </Button>
            </>
          }
        >
          <form
            id="appliance-form"
            className="space-y-4"
            onSubmit={submitForm}
            noValidate
          >
            <Input
              label="Název spotřebiče"
              value={draft.name}
              onChange={(name) => setDraft((current) => ({ ...current, name }))}
              error={errors.name}
              autoComplete="off"
              maxLength={30}
            />
            <div className="space-y-2">
              <NumberStepper
                label="Příkon"
                value={draft.powerKw}
                onChange={(powerKw) =>
                  setDraft((current) => ({ ...current, powerKw }))
                }
                min={0.1}
                max={10}
                step={0.1}
                unit="kW"
              />
              {errors.powerKw && (
                <p className="text-xs font-medium text-expensive" role="alert">
                  {errors.powerKw}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <NumberStepper
                label="Délka cyklu"
                value={draft.durationH}
                onChange={(durationH) =>
                  setDraft((current) => ({ ...current, durationH }))
                }
                min={1}
                max={12}
                step={1}
                unit="h"
              />
              {errors.durationH && (
                <p className="text-xs font-medium text-expensive" role="alert">
                  {errors.durationH}
                </p>
              )}
            </div>
          </form>
        </Modal>
      ) : modal?.type === 'delete' && selectedAppliance ? (
        <Modal
          open
          onClose={closeModal}
          title={`Smazat spotřebič ${selectedAppliance.name}?`}
          footer={
            <>
              <Button type="button" variant="secondary" onClick={closeModal}>
                Zrušit
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => deleteAppliance(selectedAppliance.id)}
              >
                Smazat
              </Button>
            </>
          }
        >
          <p className="text-sm leading-5 text-fg-muted">
            Doporučení pro něj zmizí. Akci nelze vrátit.
          </p>
        </Modal>
      ) : selectedApplianceIsMissing ? (
        <Modal
          open
          onClose={closeModal}
          title="Spotřebič nebyl nalezen"
          footer={
            <Button type="button" variant="secondary" onClick={closeModal}>
              Zavřít
            </Button>
          }
        >
          <p className="text-sm leading-5 text-fg-muted">
            Tento spotřebič už není v seznamu. Zavři okno a zkus to znovu.
          </p>
        </Modal>
      ) : null}
    </div>
  )
}
