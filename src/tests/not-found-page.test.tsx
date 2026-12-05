import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { NotFoundPage } from '../pages/NotFoundPage'

describe('NotFoundPage', () => {
  it('shows a not-found message and returns the visitor to the home page', async () => {
    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <Routes>
          <Route path="/" element={<h1>Úvodní stránka</h1>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Stránka nebyla nalezena' }),
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: 'Zpět na úvodní stránku' }),
    )

    expect(
      await screen.findByRole('heading', { name: 'Úvodní stránka' }),
    ).toBeInTheDocument()
  })
})
