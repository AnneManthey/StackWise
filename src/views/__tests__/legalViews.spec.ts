import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ImprintView from '../ImprintView.vue'
import PrivacyView from '../PrivacyView.vue'

const options = { global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } } }

describe('legal pages', () => {
  it('names the person responsible in the imprint', () => {
    const wrapper = mount(ImprintView, options)
    expect(wrapper.get('h1').text()).toBe('Impressum')
    expect(wrapper.text()).toContain('Anne Manthey')
    expect(wrapper.text()).toContain('37075 Göttingen')
  })

  it('states in the privacy policy that no cookies are set and who hosts the site', () => {
    const wrapper = mount(PrivacyView, options)
    expect(wrapper.get('h1').text()).toBe('Datenschutzerklärung')
    expect(wrapper.text()).toContain('keine Cookies')
    expect(wrapper.text()).toContain('netcup GmbH')
  })
})
