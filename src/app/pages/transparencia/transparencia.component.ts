import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
import { FooterWidget } from 'src/app/shared/footer';

interface InstitutionalDocument {
  name: string;
  file: string;
}

@Component({
  selector: 'app-transparencia',
  standalone: true,
  imports: [CommonModule, FooterWidget],
  templateUrl: './transparencia.component.html',
  styleUrls: ['./transparencia.component.css']
})
export class TransparenciaComponent {
  documents: InstitutionalDocument[] = [
    {
      name: 'Ata de Eleição da Diretoria',
      file: 'ist_ata_eleicao.pdf'
    },
    {
      name: 'Estatuto Social',
      file: 'ist_estatuto_social.pdf'
    },
    {
      name: 'CNPJ',
      file: 'ist_cnpj.pdf'
    },
    {
      name: 'Utilidade Pública Municipal',
      file: 'ist_utilidade_publ_municipal.pdf'
    },
    {
      name: 'Utilidade Pública Estadual',
      file: 'ist_utilidade_publ_estadual.pdf'
    }
  ];

  openDocument(doc: InstitutionalDocument): void {
    const apiBaseUrl = environment.apiUrl.replace(/\/+$/, '').replace(/\/api$/, '');
    const url = `${apiBaseUrl}/api/istbrasil.private/documents/${doc.file}`;

    window.open(url, '_blank');
  }
}