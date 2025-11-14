export class DateUtil {
  static startOfDay(date?: string): number {
    let startOfDay: Date;

    if (date) {
      startOfDay = new Date(Number(date));
    } else {
      startOfDay = new Date();
    }

    startOfDay.setHours(0, 0, 0, 0);
    console.log(startOfDay);

    return startOfDay.getTime();
  }

  static endOfDay(date?: string): number {
    let endOfDay: Date;

    if (date) {
      endOfDay = new Date(Number(date));
    } else {
      endOfDay = new Date();
    }

    endOfDay.setHours(23, 59, 59, 999);
    console.log(endOfDay);

    return endOfDay.getTime();
  }

  static differenceInDaysLocalTimezone(date1: Date, date2: Date): number {
    // Calculating the time difference of two dates
    const differenceInTime = date2.getTime() - date1.getTime();

    // Calculating the no. of days between two dates
    const differenceInDays = Math.round(differenceInTime / (1000 * 3600 * 24));

    return differenceInDays;
  }

  static differenceInDaysUtc(date1: Date, date2: Date): number {
    // Convert dates to UTC timestamps
    const utc1 = Date.UTC(
      date1.getFullYear(),
      date1.getMonth(),
      date1.getDate(),
    );
    const utc2 = Date.UTC(
      date2.getFullYear(),
      date2.getMonth(),
      date2.getDate(),
    );

    // Calculate the time difference in milliseconds
    const timeDiff = Math.abs(utc2 - utc1);

    // Convert milliseconds to days
    const differenceInDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    return differenceInDays;
  }

  static computeSettlementPeriod(time: string): string {
    const now = new Date();
    const prevTime = new DateStamp(now.getTime());

    switch (time) {
      case 'six_hourly':
        prevTime.addHours(-6);
        break;
      case 'three_hourly':
        prevTime.addHours(-3);
        break;
      case 'one_hourly':
        prevTime.addHours(-1);
        break;
      case 'end_of_day':
        prevTime.addHours(-12);
        break;
      case 'every_ten_minutes':
        prevTime.addMinutes(-10);
        break;
      default:
        prevTime.addMinutes(-30);
    }

    return `${new Date(prevTime.value()[0])} - ${now}`;
  }
}

export class DateStamp {
  baseTimeStamp: number;

  constructor(baseTimeStamp?: number) {
    this.baseTimeStamp = baseTimeStamp ?? new Date().getTime();
  }

  startOfDay(): [number, string] {
    const sod = DateUtil.startOfDay(this.baseTimeStamp.toString());
    return [sod, new Date(sod).toString()];
  }

  endOfDay(): [number, string] {
    const eod = DateUtil.endOfDay(this.baseTimeStamp.toString());
    return [eod, new Date(eod).toString()];
  }

  addDays(numberOfDays: number): DateStamp {
    this.baseTimeStamp += 1000 * 60 * 60 * 24 * numberOfDays;
    return this;
  }

  addHours(numberOfHours: number): DateStamp {
    this.baseTimeStamp += 1000 * 60 * 60 * numberOfHours;
    return this;
  }

  addMinutes(numberOfMinutes: number): DateStamp {
    this.baseTimeStamp += 1000 * 60 * numberOfMinutes;
    return this;
  }

  addSeconds(numberOfSeconds: number): DateStamp {
    this.baseTimeStamp += 1000 * numberOfSeconds;
    return this;
  }

  value(): [number, string] {
    return [this.baseTimeStamp, new Date(this.baseTimeStamp).toString()];
  }

  public toString(): string {
    return new Date(this.baseTimeStamp).toString();
  }
}
