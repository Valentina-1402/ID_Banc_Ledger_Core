export class SupabaseUtil {
  static getFunctionBaseUrl(functionName: string): string {
    const supabaseUrl = <string>process.env.SUPABASE_URL;
    const strList = supabaseUrl.split('https://');

    if (strList.length > 1) {
      const projectId = strList[1]?.split('.')[0] ?? '';

      return `https://${projectId}.functions.supabase.co/${functionName}`;
    } else return functionName;
  }

  static paginate(params?: {
    order: 'NEWEST_FIRST' | 'OLDEST_FIRST';
    pageSize: number;
    pagenNumber: number;
  }): {
    lowerRange: number;
    order: 'NEWEST_FIRST' | 'OLDEST_FIRST';
    upperRange: number;
  } {
    const pageNumber = params?.pagenNumber ?? 1;
    const pageSize = params?.pageSize ?? 100;
    const edge = pageNumber > 1 ? 1 : 0;
    const lowerRange = pageSize * (pageNumber - 1) + edge;

    return {
      lowerRange,
      order: params?.order ?? 'NEWEST_FIRST',
      upperRange: pageSize * pageNumber,
    };
  }
}
