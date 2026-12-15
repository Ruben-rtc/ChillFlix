/**
 * Tests de BaseSelect (tâche FI2) : liste déroulante réutilisable avec v-model.
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseSelect from '@/components/ui/BaseSelect.vue'

const options = [
  { value: '', label: 'Tous les genres' },
  { value: '878', label: 'Science-Fiction' },
  { value: '12', label: 'Aventure' },
]

function mountSelect(props = {}) {
  return mount(BaseSelect, { props: { label: 'Genre', options, modelValue: null, ...props } })
}

describe('Liste déroulante', () => {
  it('affiche le label et une option par choix dans un vrai <select>', () => {
    const wrapper = mountSelect()
    expect(wrapper.find('.label').text()).toBe('Genre')
    expect(wrapper.find('select').exists()).toBe(true)
    expect(wrapper.findAll('option').map((o) => o.text())).toEqual([
      'Tous les genres',
      'Science-Fiction',
      'Aventure',
    ])
  })

  it('affiche la valeur du modèle comme choix courant', () => {
    expect(mountSelect({ modelValue: '878' }).find('select').element.value).toBe('878')
  })

  it('émet update:modelValue avec la valeur choisie (pour v-model)', async () => {
    const wrapper = mountSelect()
    await wrapper.find('select').setValue('12')
    expect(wrapper.emitted('update:modelValue')).toEqual([['12']])
  })

  it("émet null quand on choisit l'option vide", async () => {
    const wrapper = mountSelect({ modelValue: '878' })
    await wrapper.find('select').setValue('')
    expect(wrapper.emitted('update:modelValue')).toEqual([[null]])
  })
})

describe('États', () => {
  it('éclaircit la bordure seulement quand une valeur est choisie', () => {
    expect(mountSelect().classes()).not.toContain('select--filled')
    expect(mountSelect({ modelValue: '878' }).classes()).toContain('select--filled')
  })

  it('est désactivé avec la prop disabled', () => {
    const wrapper = mountSelect({ disabled: true })
    expect(wrapper.find('select').attributes('disabled')).toBeDefined()
    expect(wrapper.classes()).toContain('select--disabled')
  })
})
