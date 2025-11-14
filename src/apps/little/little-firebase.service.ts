import { Injectable } from "@nestjs/common";
import admin from "firebase-admin";

@Injectable()
export class LittleFirebase {
  private clientEmail: string;
  private privateKey: string;
  private projectId: string;
  constructor() {
    this.fetchDetails();
  }

  async fetchDetails() {
    if (process.env.NODE_ENV === "production" || process.env.NODE_ENV === 'development') {
      const filePath = process.env.SERVICE_ACCOUNT_FILE_PATH as string
      if(filePath){
        const serviceAccount = await import(filePath);
        this.clientEmail = serviceAccount.client_email;
        this.privateKey = serviceAccount.private_key;
        this.projectId = serviceAccount.project_id;
      }
    } else {
      this.clientEmail = process.env.FIREBASE_CLIENT_EMAIL ?? "";
      this.privateKey = process.env.FIREBASE_PRIVATE_KEY ?? "";
      this.projectId = process.env.FIREBASE_PROJECT_ID ?? "";
    }

    admin.initializeApp({
      credential: admin.credential.cert({
        clientEmail: this.clientEmail,
        privateKey: this.privateKey?.replace(/\\n/g, "\n"),
        projectId: this.projectId,
      }),
    });
  }
  cardBlockNotif(token?: string) {
    this.sendMessgeNotif(
      {
        title: "Your child’s card has been blocked",
        body: "Please let us know if you would like to request for a card replacement.",
      },
      token
    );
  }

  cardUnblockNotif(token?: string) {
    this.sendMessgeNotif(
      {
        title: "Your child’s card has been unblocked",
        body: "If you didn’t authorize this, Please let us know Immediately",
      },
      token
    );
  }

  terminalDebitNotif(
    amount: string,
    terminal: string,
    balance: string,
    childName: string,
    token?: string
  ) {
    this.sendMessgeNotif(
      {
        title: "Little Debit Alert",
        body: `${childName} just withdrew ₦${amount} from card at ${terminal}. The new balance is ₦${balance}`,
      },
      token
    );
  }

  debitNotif(
    amount: string,
    school: string,
    balance: string,
    childName: string,
    token?: string
  ) {
    this.sendMessgeNotif(
      {
        title: "Little Debit Alert",
        body: `${childName} was charged ₦${amount} from wallet at ${school}. The new balance is ₦${balance}`,
      },
      token
    );
  }

  creditNotif(
    amount: string,
    from: string,
    balance: string,
    childName: string,
    token?: string
  ) {
    this.sendMessgeNotif(
      {
        title: "Little Credit Alert",
        body: `${childName} just received ₦${amount} from ${from}. The new balance is ₦${balance}`,
      },
      token
    );
  }

  cardChargeNotif(
    amount: string,
    orgName: string,
    balance: string,
    childName: string,
    token?: string
  ) {
    this.sendMessgeNotif(
      {
        title: "Little Debit Alert",
        body: `${childName} was charged ₦${amount} at ${orgName}. The new balance is ₦${balance}`,
      },
      token
    );
  }

  childCheckinNotif(
    school: string,
    date: string,
    childName: string,
    token?: string
  ) {
    this.sendMessgeNotif(
      {
        title: "Child Check In",
        body: `${childName} just checked in ${school} at ${date}.`,
      },
      token
    );
  }

  childCheckoutNotif(
    school: string,
    date: string,
    childName: string,
    token?: string
  ) {
    this.sendMessgeNotif(
      {
        title: "Child Check Out",
        body: `${childName} just checked out ${school} at ${date}.`,
      },
      token
    );
  }

  cardRequestNotif(token?: string) {
    this.sendMessgeNotif(
      {
        title: "Card Request Received",
        body: `Your child's card request has been received. The card is currently being processed and will be shipped to your child’s school`,
      },
      token
    );
  }

  limitChangeNotif(amount: string, token?: string) {
    this.sendMessgeNotif(
      {
        title: "Limit Change Notification",
        body: `Your child’s Limit has been set to ${amount} as requested. If you didn’t authorize this, Please let us know Immediately`,
      },
      token
    );
  }

  lowBalanceNotif(token?: string) {
    this.sendMessgeNotif(
      {
        title: "Your child's balance is low!",
        body: `Kindly fund the child's account. Login to see your child's account`,
      },
      token
    );
  }

  statementNotif(month: string, token?: string) {
    this.sendMessgeNotif(
      {
        title: "Your child's statement of account is ready!",
        body: `The statement of account for your child for the month of ${month} is ready`,
      },
      token
    );
  }

  sendMessgeNotif(
    { title, body }: { title: string; body: string },
    token?: string
  ) {
    if (!token) return;
    const message = {
      notification: {
        title,
        body,
      },
      token: token,
    };
    admin
      .messaging()
      .send(message)
      .then((response: any) => {
        console.log("Notification sent:", response);
      })
      .catch((error: any) => {
        console.error("Error sending notification:", error);
      });
  }
}
