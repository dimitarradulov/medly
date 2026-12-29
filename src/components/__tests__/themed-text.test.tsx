import { render } from '@testing-library/react-native';

import { ThemedText } from '@/components/themed-text';

describe('<ThemedText />', () => {
  it('renders children text', async () => {
    const { getByText } = await render(<ThemedText>Hello Medly</ThemedText>);

    expect(getByText('Hello Medly')).toBeTruthy();
  });

  it('applies typography styles for the given type', async () => {
    const { getByText } = await render(<ThemedText type="title">Title Text</ThemedText>);

    const element = getByText('Title Text');
    expect(element.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ fontSize: 48, fontWeight: 600 })])
    );
  });
});
