export class StringUtil {
  static returnCamelCase(stringValue: string): string {
    return stringValue
      .toLowerCase()
      .replace(/\s(.)/g, function (a) {
        return a.toUpperCase();
      })
      .replace(/\s/g, '')
      .replace(/^(.)/, function (b) {
        return b.toLowerCase();
      });
  }

  static queryObjectToQueryString(
    obj: Record<string, string | undefined>,
  ): string {
    const queryArray: string[] = [];
    for (const key in obj) {
      if (obj.hasOwnProperty(key) && obj[key] !== undefined) {
        queryArray.push(
          `${encodeURIComponent(key)}=${encodeURIComponent(
            obj[key] as string,
          )}`,
        );
      }
    }
    return queryArray.join('&');
  }
}
