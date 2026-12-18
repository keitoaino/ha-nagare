import { css } from 'lit';

export const cardStyles = css`
  :host {
    --nagare-wash: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    --nagare-soft-wash: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
    --nagare-error-wash: color-mix(in srgb, var(--error-color) 14%, transparent);
    --nagare-transition: 300ms cubic-bezier(0.4, 0, 0.2, 1);
  }

  ha-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    color: var(--primary-text-color);
  }

  button {
    font-family: inherit;
    cursor: pointer;
    border: 0;
    color: inherit;
  }

  button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }

  .numeric {
    font-variant-numeric: tabular-nums;
  }

  .secondary {
    color: var(--secondary-text-color);
  }

  .icon-button {
    width: 36px;
    height: 36px;
    flex: none;
    border-radius: 50%;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    stroke: var(--secondary-text-color);
    transition:
      background var(--nagare-transition),
      opacity var(--nagare-transition);
  }

  .icon-button:hover {
    background: var(--nagare-wash);
  }

  .icon-button:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 16px 6px;
  }

  .title {
    font-size: var(--ha-card-header-font-size, 24px);
    font-weight: 500;
    line-height: 1.2;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .speeds {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 12.5px;
    font-weight: 500;
    flex: none;
  }

  .speeds span {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .connections {
    stroke: var(--secondary-text-color);
  }

  .speed-down {
    stroke: var(--accent-color);
  }

  .speed-up {
    stroke: var(--success-color);
  }

  .chips:first-child {
    padding-top: 14px;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 6px 16px 10px;
  }

  .chip {
    height: 28px;
    padding: 0 12px;
    border-radius: 14px;
    font-size: 12.5px;
    font-weight: 500;
    background: var(--nagare-wash);
    transition: background var(--nagare-transition);
  }

  .chip:hover {
    background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
  }

  .chip[aria-pressed='true'] {
    background: color-mix(in srgb, var(--primary-color) 22%, transparent);
  }

  .chip .count {
    opacity: 0.65;
  }

  .alert {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 6px 16px 16px;
    padding: 12px 14px;
    border-radius: 10px;
    background: var(--nagare-error-wash);
    stroke: var(--error-color);
  }

  .alert:first-child {
    margin-top: 16px;
  }

  .alert svg {
    flex: none;
  }

  .alert-text {
    flex: 1;
    min-width: 0;
  }

  .alert-title {
    font-size: 14px;
    font-weight: 500;
  }

  .alert-detail {
    font-size: 12.5px;
  }

  .retry {
    height: 32px;
    padding: 0 12px;
    border-radius: var(--ha-button-border-radius, 10px);
    background: color-mix(in srgb, var(--primary-text-color) 10%, transparent);
    font-size: 13px;
    font-weight: 500;
    transition: background var(--nagare-transition);
  }

  .retry:hover {
    background: color-mix(in srgb, var(--primary-text-color) 16%, transparent);
  }

  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 32px 16px 36px;
    text-align: center;
    stroke: var(--secondary-text-color);
  }

  .empty-title {
    font-size: 14px;
    font-weight: 500;
  }

  .empty-detail {
    font-size: 12.5px;
  }

  .rows.is-scrollable {
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: color-mix(in srgb, var(--primary-text-color) 24%, transparent) transparent;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
  }

  .row + .row {
    border-top: 1px solid var(--divider-color);
  }

  .row.is-error {
    background: color-mix(in srgb, var(--error-color) 12%, transparent);
  }

  .row-disc {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--nagare-wash);
  }

  .row-body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .row-name,
  .row-detail {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.3;
  }

  .row-name {
    font-size: 14px;
    font-weight: 500;
  }

  .row-detail {
    font-size: 12.5px;
  }

  .progress {
    height: 4px;
    border-radius: 2px;
    background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
  }

  .progress-fill {
    height: 4px;
    border-radius: 2px;
    transition: width 800ms cubic-bezier(0.4, 0, 0.2, 1);
  }

  .compact-list {
    padding-bottom: 4px;
  }

  .compact-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 16px;
  }

  .compact-row + .compact-row {
    border-top: 1px solid var(--divider-color);
  }

  .compact-row.is-error {
    background: color-mix(in srgb, var(--error-color) 12%, transparent);
  }

  .compact-row svg {
    flex: none;
  }

  .compact-name {
    flex: 1;
    min-width: 0;
    font-size: 13.5px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .compact-meta {
    flex: none;
    font-size: 12.5px;
  }

  .footer {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 12px;
    padding: 9px 16px 12px;
    border-top: 1px solid var(--divider-color);
    font-size: 12.5px;
  }

  .footer .speeds {
    color: var(--primary-text-color);
  }

  .summary {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px;
  }

  .summary-head {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .summary-disc {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--nagare-wash);
    stroke: var(--state-icon-active-color);
  }

  .summary-title {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
  }

  .summary-line {
    font-size: 12.5px;
  }

  .stats {
    display: flex;
    gap: 8px;
  }

  .stat {
    flex: 1 1 0;
    padding: 8px 10px;
    border-radius: 10px;
    background: var(--nagare-soft-wash);
    min-width: 0;
  }

  .stat-value {
    font-size: 18px;
    font-weight: 500;
    line-height: 1.2;
  }

  .stat-label {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    white-space: nowrap;
    overflow: hidden;
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex: none;
  }

  @media (max-width: 420px) {
    .stats {
      flex-wrap: wrap;
    }

    .stat {
      flex-basis: calc(50% - 4px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    .progress-fill {
      transition: none !important;
    }
  }
`;
