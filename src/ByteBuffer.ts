const SizeMap = {
	BYTE: 1,
	SHORT: 2,
	INT: 4,
	LONG: 8,
	FLOAT: 4,
	DOUBLE: 8,
} as const;

/**
 * Java style ByteBuffer implementation in TypeScript
 */
export class ByteBuffer {
	#buffer: Buffer;
	#position = 0;

	public constructor(size: number) {
		this.#buffer = Buffer.alloc(size);
	}

	public get(index?: number): number {
		if (index !== undefined) {
			return this.#buffer[index];
		}
		const data = this.#buffer[this.#position];
		this.#position += SizeMap.BYTE;
		return data;
	}

	public getChar(index?: number): string {
		return String.fromCodePoint(this.get(index));
	}

	public getShort(index?: number): number {
		const pos = this.getPos(index);
		const {byteSize} = this.assertCapacity(SizeMap.SHORT, pos);
		return this.#buffer.subarray(pos, pos + byteSize).readInt16BE();
	}

	public set(value: number, index?: number): void {
		const {position} = this.assertCapacity(SizeMap.BYTE, this.getPos(index));
		this.#buffer[position] = value;
	}

	public putChar(value: string, index?: number): void {
		const codePoint = value.codePointAt(0);
		if (codePoint === undefined) {
			throw new Error('Invalid character');
		}
		this.set(codePoint, this.getPos(index));
	}

	public rewind(): void {
		this.#position = 0;
	}

	/**
	 * Get remaining byte count
	 */
	public remaining(): number {
		return this.#buffer.length - this.#position;
	}

	/**
	 * Check if there are remaining bytes
	 * @returns
	 */
	public hasRemaining(): boolean {
		return this.remaining() > 0;
	}

	public capacity(): number {
		return this.#buffer.length;
	}

	public clear(): void {
		this.#position = 0;
		this.#buffer.fill(0);
	}

	public position(position?: number): number {
		if (position !== undefined) {
			this.#position = this.assertPosition(position);
		}
		return this.#position;
	}

	private assertPosition(value: number): number {
		if (value < 0 || value >= this.#buffer.length) {
			throw new Error('Index out of bounds');
		}
		return value;
	}

	private assertCapacity(byteSize: number, position: number): {byteSize: number; position: number} {
		if (position + byteSize > this.#buffer.length) {
			throw new Error('Buffer overflow');
		}
		return {byteSize, position};
	}

	private getPos(index?: number): number {
		return index ?? this.#position;
	}
}
