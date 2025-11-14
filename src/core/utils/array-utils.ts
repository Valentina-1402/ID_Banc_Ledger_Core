export class ArrayUtil {
    static removeDuplicates<T>(arrayElements: Array<T | undefined>): T[] {
        return [
            ...new Set(arrayElements.filter((element): element is T => !!element)),
        ];
    }

    static cartesianProduct(args: string[][]): string[][] {
        const result: string[][] = [],
            max = args.length - 1;

        function helper(arr: string[], i: number): void {
            for (let j = 0, l = <number>args[i]?.length; j < l; j++) {
                const a = arr.slice(0);

                a.push(<string>args[i]![j]);
                if (i === max) result.push(a);
                else helper(a, i + 1);
            }
        }

        helper([], 0);

        return result;
    }
}
