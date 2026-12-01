import { LitElement, css, html, nothing } from 'lit';
import type { TemplateResult } from 'lit';

import { createLocalize } from './localize';
import type { Localize } from './localize';
import type { HomeAssistant, NagareCardConfig } from './types';

function select(localize: Localize, prefix: string, values: string[]) {
  return {
    select: {
      mode: 'dropdown',
      options: values.map((value) => ({ value, label: localize(`${prefix}${value}`) })),
    },
  };
}

function buildSchema(localize: Localize) {
  return [
    { name: 'device_id', required: true, selector: { device: { integration: 'nagare' } } },
    { name: 'title', selector: { text: {} } },
    { name: 'layout', selector: select(localize, 'editor.layout_', ['full', 'compact', 'summary']) },
    { name: 'filter', selector: select(localize, 'filter.', ['all', 'downloading', 'seeding', 'paused', 'error']) },
    { name: 'sort', selector: select(localize, 'editor.sort_', ['attention', 'name', 'progress', 'added']) },
    { name: 'max_items', selector: { number: { min: 1, max: 50, mode: 'slider' } } },
    { name: 'show_title', selector: { boolean: {} } },
    { name: 'show_speeds', selector: { boolean: {} } },
    { name: 'show_filters', selector: { boolean: {} } },
    { name: 'show_progress', selector: { boolean: {} } },
    { name: 'scrollable', selector: { boolean: {} } },
  ];
}

const FORM_DEFAULTS: Partial<NagareCardConfig> = {
  layout: 'full',
  filter: 'all',
  sort: 'attention',
  max_items: 8,
  show_title: true,
  show_speeds: true,
  show_filters: true,
  show_progress: true,
  scrollable: false,
};

export class NagareCardEditor extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
  `;

  static properties = {
    hass: { attribute: false },
    config: { state: true },
  };

  hass?: HomeAssistant;
  config?: NagareCardConfig;

  setConfig(config: NagareCardConfig): void {
    this.config = config;
  }

  async connectedCallback(): Promise<void> {
    super.connectedCallback();
    // ha-form and its selectors are lazy-loaded by Home Assistant; asking a built-in
    // card for its editor is the documented way to make sure they are defined.
    if (!customElements.get('ha-form')) {
      const entitiesCard = customElements.get('hui-entities-card') as unknown as
        | { getConfigElement?: () => Promise<unknown> }
        | undefined;
      await entitiesCard?.getConfigElement?.();
      this.requestUpdate();
    }
  }

  protected render(): TemplateResult | typeof nothing {
    if (!this.hass || !this.config) {
      return nothing;
    }
    const localize = createLocalize(this.hass.locale?.language ?? this.hass.language);
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${{ ...FORM_DEFAULTS, ...this.config }}
        .schema=${buildSchema(localize)}
        .computeLabel=${(item: { name: string }) => localize(`editor.${item.name}`)}
        @value-changed=${this.valueChanged}
      ></ha-form>
    `;
  }

  private valueChanged(event: CustomEvent<{ value: NagareCardConfig }>): void {
    event.stopPropagation();
    const config = { ...event.detail.value, type: this.config?.type ?? 'custom:nagare-card' };
    if (!config.title) {
      delete config.title;
    }
    this.config = config;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true }));
  }
}

if (!customElements.get('nagare-card-editor')) {
  customElements.define('nagare-card-editor', NagareCardEditor);
}
