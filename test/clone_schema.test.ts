import convert from '../src';

const deepFreeze = <T>(value: T): T => {
	if (value && typeof value === 'object') {
		Object.freeze(value);
		Object.values(value).forEach(deepFreeze);
	}
	return value;
};

it('cloning schema by default', async ({ expect }) => {
	const schema = {
		$schema: 'http://json-schema.org/draft-04/schema#',
		type: ['string', 'null'],
	};

	const result = await convert(schema);

	const expected = {
		type: 'string',
		nullable: true,
	};

	expect(result).toEqual(expected);
	expect(result).not.toEqual(schema);
});

it('cloning schema with cloneSchema option', async ({ expect }) => {
	const schema = {
		$schema: 'http://json-schema.org/draft-04/schema#',
		type: ['string', 'null'],
	};

	const result = await convert(schema, { cloneSchema: true });

	const expected = {
		type: 'string',
		nullable: true,
	};

	expect(result).toEqual(expected);
	expect(result).not.toEqual(schema);
});

it('does not mutate referenced definitions while cloning', async ({
	expect,
}) => {
	const schema = deepFreeze({
		$schema: 'http://json-schema.org/draft-07/schema#',
		definitions: {
			Container: {
				type: 'object',
				properties: {
					value: { $ref: '#/definitions/Value' },
				},
			},
			Value: { type: 'string' },
		},
	});

	const first = await convert(schema);
	const second = await convert(schema);

	expect(first).toEqual(second);
	expect((first.definitions?.Container as any).properties.value).toEqual({
		$ref: '#/definitions/Value',
	});
});

it('direct schema modification', async ({ expect }) => {
	const schema = {
		$schema: 'http://json-schema.org/draft-04/schema#',
		type: ['string', 'null'],
	};

	const result = await convert(schema, { cloneSchema: false });

	const expected = {
		type: 'string',
		nullable: true,
	};

	expect(result).toEqual(expected);
	expect(result).toEqual(schema);
});
