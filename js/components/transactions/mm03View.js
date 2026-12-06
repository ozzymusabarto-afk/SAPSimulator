/**
 * NexusTech ERP • MM03 View Component
 * Transação de Consulta de Dados Mestres de Materiais & Disponibilidade ATP
 */

import { Icons } from '../../utils/icons.js';
import { Formatters } from '../../utils/formatters.js';
import { db } from '../../core/engine/erpDatabase.js';
import { scenarioEngine } from '../../core/engine/scenarioEngine.js';

export class Mm03ViewComponent {
  constructor(onNavigate) {
    this.onNavigate = onNavigate;
    this.container = document.createElement('div');
    this.container.className = 'mm03-view';
    this.selectedMaterialId = '';
    this.searchError = '';
    this.showMaterialList = false;
    this.materialQuery = '';
    this.currentScenarioId = null; // Lote D: guard de cenario
  }

  resetForm() {
    // Lote D: limpa estado ao mudar de missao
    this.selectedMaterialId = '';
    this.searchError = '';
    this.showMaterialList = false;
    this.materialQuery = '';
  }

  render() {
    const scenario = scenarioEngine.getActiveScenario();
    const activeScenarioId = scenario ? scenario.id : null;
    if (this.currentScenarioId !== activeScenarioId) {
      this.resetForm();
      this.currentScenarioId = activeScenarioId;
    }
    const material = this.selectedMaterialId ? db.getMaterial(this.selectedMaterialId) : null;
    const normalizedQuery = this.materialQuery.trim().toUpperCase();
    const materialList = db.getAllMaterials().filter(item => {
      if (!normalizedQuery) return true;
      return `${item.id} ${item.description}`.toUpperCase().includes(normalizedQuery);
    });

    this.container.innerHTML = `
      <div class="transaction-header-bar">
        <div class="transaction-title-group">
          <span class="transaction-tcode-badge">MM03</span>
          <div class="transaction-title-text-block">
            <div class="transaction-title">Exibir Material: Dados Básicos, Vendas & Estoque (ATP)</div>
            <div class="text-xs text-muted">Mestre de Materiais • Tabelas MARA / MARC / MARD</div>
          </div>
        </div>
        <div class="transaction-actions">
          <span class="erp-badge erp-badge-sap text-xs">Centro 1000 • Depósito DEP1</span>
        </div>
      </div>

      <!-- Barra de Seleção de Material -->
      <div class="transaction-selection-bar">
        <div class="transaction-selection-group" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <span class="transaction-selection-label">Material (MATNR):</span>
          <input
            type="text"
            id="mm03-material-input"
            class="erp-input font-mono font-bold text-xs"
            placeholder="Ex: MAT-1001"
            value="${this.selectedMaterialId || ''}"
            style="width: 150px; text-transform: uppercase;"
          />
          <button class="btn btn-primary btn-sm" id="btn-search-material" title="Consultar o código informado ou abrir a lista de materiais">
            ${Icons.search} Consultar / Pesquisar
          </button>
        </div>
        <div class="text-xs text-muted font-mono">
          ${material ? `Tipo: <span class="font-bold text-primary">${material.type || 'FERT'}</span>` : 'Acesso Inicial ao Mestre'}
        </div>
      </div>

      ${this.searchError ? `
        <div class="erp-alert erp-alert-danger" style="margin: 12px 0; padding: 10px 14px; border-radius: 6px; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; font-size: 13px; display: flex; align-items: center; gap: 8px;">
          ${Icons.alertTriangle}
          <span>${this.searchError}</span>
        </div>
      ` : ''}

      ${this.showMaterialList ? `
        <div class="erp-card" style="margin-top: 12px; padding: 12px; border: 1px solid var(--erp-blue-primary); background: #f8fbff;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 9px;">
            <div>
              <strong style="color: var(--erp-navy-900);">Selecionar material</strong>
              <div class="text-xs text-muted" style="margin-top: 3px;">Pesquise pelo código MAT ou pelo nome do produto. ${materialList.length} resultado(s).</div>
            </div>
            <button class="btn btn-secondary btn-xs" id="btn-close-material-list">Fechar lista</button>
          </div>
          <input type="text" id="mm03-material-list-filter" class="erp-input" placeholder="Ex.: servidor, fibra, MAT-1001" value="${this.materialQuery}" style="width: 100%; margin-bottom: 9px;" autocomplete="off" />
          <div class="erp-table-container" style="max-height: 260px; overflow-y: auto; background: #fff;">
            <table class="erp-table">
              <thead><tr><th>Material</th><th>Descrição</th><th>Centro</th><th>ATP</th><th></th></tr></thead>
              <tbody>
                ${materialList.length ? materialList.map(item => `
                  <tr>
                    <td class="font-mono font-bold text-primary">${item.id}</td>
                    <td>${item.description}</td>
                    <td class="font-mono">${item.plantId}</td>
                    <td class="font-mono">${item.stockAvailable} ${item.baseUnit}</td>
                    <td><button class="btn btn-primary btn-xs btn-select-material" data-material-id="${item.id}">Selecionar</button></td>
                  </tr>
                `).join('') : '<tr><td colspan="5" class="text-muted" style="text-align:center; padding:16px;">Nenhum material corresponde à pesquisa.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      ${!material ? `
        <!-- Estado Vazio Inicial -->
        <div class="erp-card" style="text-align: center; padding: 48px 16px; background: #ffffff; margin-top: 16px; border: 1px dashed #cbd5e1; border-radius: 8px;">
          <div style="color: var(--erp-blue-primary); margin-bottom: 12px; font-size: 28px;">${Icons.package}</div>
          <h4 class="font-semibold" style="color: var(--erp-navy-900); font-size: 16px; margin-bottom: 6px;">Nenhum material carregado para exibição</h4>
          <p class="text-xs text-muted" style="max-width: 520px; margin: 0 auto; line-height: 1.5;">
          Informe o código do material (MATNR) no campo acima e clique em <strong>Consultar / Pesquisar</strong>. Se não souber o código, deixe o campo vazio e pressione <strong>Enter</strong> para abrir a lista; você poderá pesquisar pelo nome e selecionar o produto correto.
          </p>
        </div>
      ` : `

      <!-- Resumo do Material -->
      <div class="transaction-section">
        <div class="section-title">
          <span>Dados Centrais do Produto (Tabela MARA)</span>
          <span class="erp-badge erp-badge-sap text-xs">Visão Dados Básicos 1</span>
        </div>

        <div class="form-grid-3">
          <div class="erp-form-group">
            <label class="erp-form-label">Código do Material (MATNR)</label>
            <input type="text" class="erp-input font-mono font-bold" value="${material.id}" readonly />
          </div>
          <div class="erp-form-group">
            <label class="erp-form-label">Texto Breve do Material (MAKTX)</label>
            <input type="text" class="erp-input" value="${material.description}" readonly />
          </div>
          <div class="erp-form-group">
            <label class="erp-form-label">Unidade de Medida Básica (MEINS)</label>
            <input type="text" class="erp-input font-mono" value="${material.baseUnit} - Unidade" readonly />
          </div>
        </div>
      </div>

      <!-- Disponibilidade de Estoque (ATP / MARC / MARD) -->
      <div class="transaction-section">
        <div class="section-title">
          <span>Verificação de Disponibilidade (ATP - Available to Promise)</span>
          <span class="erp-badge erp-badge-sap text-xs">Centro 1000 • Depósito DEP1</span>
        </div>

        <div class="form-grid-3">
          <div class="erp-card" style="padding: 14px;">
            <div class="text-xs text-muted">Estoque Físico em Depósito (LABST):</div>
            <div class="font-mono text-xl font-bold text-navy-900">
              ${material.stockPhysical} ${material.baseUnit}
            </div>
            <div class="text-xs text-light" style="margin-top: 4px;">Quantidade total armazenada no CD</div>
          </div>

          <div class="erp-card" style="padding: 14px;">
            <div class="text-xs text-muted">Estoque Reservado em Ordens:</div>
            <div class="font-mono text-xl font-bold text-warning">
              ${material.stockReserved} ${material.baseUnit}
            </div>
            <div class="text-xs text-light" style="margin-top: 4px;">Comprometido com outros pedidos</div>
          </div>

          <div class="erp-card" style="padding: 14px;">
            <div class="text-xs text-muted">Disponível para Confirmação (ATP):</div>
            <div class="font-mono text-xl font-bold ${material.stockAvailable < 10 ? 'text-danger' : 'text-success'}">
              ${material.stockAvailable} ${material.baseUnit}
            </div>
            <div class="text-xs text-light" style="margin-top: 4px;">Saldo livre para emissão imediata</div>
          </div>
        </div>
      </div>

      <!-- Precificação & Dados Fiscais -->
      <div class="transaction-section">
        <div class="section-title">
          <span>Condição de Preço Base & Dados Fiscais</span>
          <span class="erp-badge erp-badge-sap text-xs">Tabela KONP / MARC</span>
        </div>

        <div class="form-grid-3">
          <div class="erp-form-group">
            <label class="erp-form-label">Preço Base Ativo (Condição PR00)</label>
            <div class="font-mono text-base font-bold ${material.basePrice > 0 ? 'text-primary' : 'text-danger'}">
              ${material.basePrice > 0 ? Formatters.currency(material.basePrice) : 'SEM REGISTRO DE PREÇO NA VK11'}
            </div>
          </div>

          <div class="erp-form-group">
            <label class="erp-form-label">Classificação Fiscal (NCM)</label>
            <input type="text" class="erp-input font-mono" value="${material.ncm}" readonly />
          </div>

          <div class="erp-form-group">
            <label class="erp-form-label">Regra Tributária ICMS</label>
            <input type="text" class="erp-input font-mono" value="${material.taxClassification}" readonly />
          </div>
        </div>
      </div>
      `}
    `;

    this.bindEvents();
    return this.container;
  }

  bindEvents() {
    const searchInput = this.container.querySelector('#mm03-material-input');
    const searchBtn = this.container.querySelector('#btn-search-material');

    const loadMaterial = (materialId) => {
      const foundMaterial = db.getMaterial(materialId);
      if (!foundMaterial) return;
      this.searchError = '';
      this.selectedMaterialId = foundMaterial.id;
      this.showMaterialList = false;
      this.materialQuery = '';
      this.render();

      const result = scenarioEngine.validateMaterialAnalysis(foundMaterial.id);
      if (!result.isValid && result.mentorSpeech) {
        this.searchError = result.mentorSpeech;
        this.render();
      }
    };

    const openMaterialList = (query = '') => {
      this.materialQuery = query;
      this.showMaterialList = true;
      this.searchError = '';
      this.render();
      const filterInput = this.container.querySelector('#mm03-material-list-filter');
      if (filterInput) {
        filterInput.focus();
        filterInput.select();
      }
    };

    const executeSearch = () => {
      const val = searchInput ? searchInput.value.trim().toUpperCase() : '';
      if (!val) {
        openMaterialList();
        return;
      }

      const foundMaterial = db.getMaterial(val);
      if (foundMaterial) loadMaterial(foundMaterial.id);
      else openMaterialList(val);
    };

    if (searchBtn) {
      searchBtn.addEventListener('click', executeSearch);
    }

    if (searchInput) {
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          executeSearch();
        }
      });
    }

    const listFilter = this.container.querySelector('#mm03-material-list-filter');
    if (listFilter) {
      listFilter.addEventListener('input', (e) => {
        this.materialQuery = e.target.value;
        this.render();
        const refreshedFilter = this.container.querySelector('#mm03-material-list-filter');
        if (refreshedFilter) {
          refreshedFilter.focus();
          refreshedFilter.setSelectionRange(this.materialQuery.length, this.materialQuery.length);
        }
      });
      listFilter.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const firstResult = db.getAllMaterials().find(item => `${item.id} ${item.description}`.toUpperCase().includes(this.materialQuery.trim().toUpperCase()));
          if (firstResult) loadMaterial(firstResult.id);
        }
      });
    }

    const closeList = this.container.querySelector('#btn-close-material-list');
    if (closeList) closeList.addEventListener('click', () => {
      this.showMaterialList = false;
      this.materialQuery = '';
      this.render();
    });

    this.container.querySelectorAll('.btn-select-material').forEach(button => {
      button.addEventListener('click', () => loadMaterial(button.dataset.materialId));
    });
  }

  getElement() {
    return this.container;
  }
}
