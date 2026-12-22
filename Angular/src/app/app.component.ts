import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { type DxChatTypes } from 'devextreme-angular/ui/chat';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { DxChatModule } from 'devextreme-angular/ui/chat';
import { DataSource } from 'devextreme-angular/common/data';
import { loadMessages } from 'devextreme/localization';
import { AppService } from './app.service';
import { REGENERATION_TEXT } from './data';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [CommonModule, DxButtonModule, DxChatModule],
})
export class AppComponent implements OnInit {
  dataSource = signal<DataSource | []>([]);

  regenerationText: string = REGENERATION_TEXT;

  user: DxChatTypes.User;

  typingUsers$: Observable<DxChatTypes.User[]>;

  alerts$: Observable<DxChatTypes.Alert[]>;

  copyButtonIcon = signal('copy');

  isDisabled = signal(false);

  constructor(private readonly appService: AppService) {
    loadMessages(this.appService.getDictionary());
    this.user = this.appService.user;
    this.alerts$ = this.appService.alerts$;
    this.typingUsers$ = this.appService.typingUsers$;
  }

  async ngOnInit(): Promise<void> {
    this.dataSource.set(await this.appService.initDataSource() ?? []);
  }

  convertToHtml(message: DxChatTypes.Message): string {
    return this.appService.convertToHtml(message.text || '');
  }

  async onMessageEntered(e: DxChatTypes.MessageEnteredEvent): Promise<void> {
    this.isDisabled.set(true);
    try {
      await this.appService.onMessageEntered(e);
    } finally {
      this.isDisabled.set(false);
    }
  }

  onCopyButtonClick(message: DxChatTypes.Message): void {
    navigator.clipboard?.writeText(message.text ?? '').catch(() => {});

    this.copyButtonIcon.set('check');

    setTimeout(() => {
      this.copyButtonIcon.set('copy');
    }, 2500);
  }

  async onRegenerateButtonClick(): Promise<void> {
    this.appService.clearAlerts();
    this.appService.updateLastMessage();
    this.isDisabled.set(true);

    try {
      await this.appService.regenerate();
    } finally {
      this.isDisabled.set(false);
    }
  }
}
