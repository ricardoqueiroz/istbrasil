import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- 
      Página: Transparência
      Arquivo: /src/app/pages/transparencia/transparencia.ts
      Nota: Header e Footer não incluídos conforme solicitação (apenas corpo da página).
    -->
    <div class="bg-slate-50 min-h-screen pb-20 font-sans text-slate-800">
      
      <!-- HERO SECTION DA PÁGINA (Sem Header de Navegação) -->
      <header class="relative ist-background rounded-b-[2.5rem] shadow-xl overflow-hidden mb-12">
        <!-- Elementos decorativos de fundo -->
        <div class="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        
        <div class="container mx-auto px-6 py-12 flex flex-col items-center text-center relative z-10">
          <!-- Imagem de Topo Solicitada -->
          <div class="mb-6 p-4 bg-white/10 backdrop-blur-md rounded-full border border-white/20 shadow-lg inline-block">
            <img src="assets/images/logo-ist.png" alt="Hero Image" class="w-9/12 md:w-auto max-h-32 object-contain mx-auto">
          </div>
          
          <h1 class="text-3xl md:text-5xl font-bold text-white mb-3 tracking-tight">
            Transparência
          </h1>
          <p class="text-emerald-100 text-lg md:text-xl font-light max-w-2xl mx-auto opacity-90">
            Ética, legalidade e clareza na gestão dos recursos.
          </p>
        </div>
      </header>

      <!-- CONTEÚDO PRINCIPAL -->
      <main class="container mx-auto px-4 md:px-6 lg:px-8">
        
        <!-- SEÇÃO: RESPONSABILIDADE -->
        <section class="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-10 mb-10 relative overflow-hidden">
          <!-- Detalhe lateral -->
          <div class="absolute top-0 left-0 h-full w-1 bg-emerald-500"></div>

          <h2 class="text-2xl font-bold text-slate-800 mb-6 flex items-center">
            <span class="bg-emerald-100 text-emerald-700 p-2 rounded-lg mr-3">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </span>
            Responsabilidade e Conformidade
          </h2>
          
          <div class="prose prose-slate max-w-none text-slate-600 leading-relaxed space-y-4 text-justify md:text-left">
            <p>
              O <strong>Instituto Sebastião Tapajós (IST)</strong> assume perante a sociedade o compromisso inegociável com a transparência no uso de seus recursos. Seja através de verbas públicas, editais de fomento ou patrocínios privados, nossa gestão pauta-se pela estrita legalidade e pela eficiência na aplicação dos investimentos.
            </p>
            <p>
              Estamos em dia com todas as obrigações fiscais e jurídicas, respeitando a legislação vigente para o terceiro setor. Acreditamos que a cultura se fortalece quando há clareza em seus processos administrativos.
            </p>
          </div>

          <div class="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-5 flex items-start gap-4">
            <div class="text-blue-500 mt-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
            </div>
            <div>
              <h4 class="font-bold text-blue-800 text-sm uppercase tracking-wide mb-1">Prestação de Contas</h4>
              <p class="text-blue-700 text-sm">
                Os relatórios financeiros e de atividades de nossos projetos serão publicados periodicamente nesta seção, garantindo o acesso público às informações de nossa gestão.
              </p>
            </div>
          </div>
        </section>

        <!-- SEÇÃO: DOCUMENTAÇÃO (DOWNLOADS) -->
        <section class="max-w-4xl mx-auto">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-xl font-bold text-slate-800">Documentação Institucional</h3>
            <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-100 px-3 py-1 rounded-full">
              Arquivos PDF
            </span>
          </div>

          <div class="grid gap-4 md:grid-cols-2">
            <div *ngFor="let doc of documents" class="group bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-400 transition-all duration-300 relative overflow-hidden cursor-pointer">
              <!-- Hover Effect Background -->
              <div class="absolute inset-0 bg-emerald-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div class="relative z-10 flex items-center justify-between">
                <div class="flex items-center gap-4">
                  <!-- Ícone File -->
                  <div class="w-12 h-12 rounded-lg bg-red-50 text-red-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                  </div>
                  
                  <div>
                    <h4 class="font-bold text-slate-700 text-sm md:text-base group-hover:text-emerald-900 transition-colors">
                      {{ doc.name }}
                    </h4>
                    <p class="text-xs text-slate-400 mt-1 flex items-center group-hover:text-emerald-600">
                      <span>Download</span>
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-5px] group-hover:translate-x-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                    </p>
                  </div>
                </div>

                <!-- Botão Ação -->
                <a [href]="doc.link" target="_blank" class="p-2 text-slate-300 group-hover:text-emerald-600 transition-colors">
                   <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                </a>
              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class App {
  documents = [
    {
      name: 'Ata de Eleição da Diretoria',
      link: '/api/istbrasil.private/documents/ist_ata_eleicao.pdf'
    },
    {
      name: 'Estatuto Social',
      link: '/api/istbrasil.private/documents/ist_estatuto_social.pdf'
    },
    {
      name: 'CNPJ',
      link: '/api/istbrasil.private/documents/ist_cnpj.pdf'
    },
    {
      name: 'Utilidade Pública Municipal',
      link: '/api/istbrasil.private/documents/ist_utilidade_publ_municipal.pdf'
    },
    {
      name: 'Utilidade Pública Estadual',
      link: '/api/istbrasil.private/documents/ist_utilidade_publ_estadual.pdf'
    }
  ];
}