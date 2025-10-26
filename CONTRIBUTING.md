# Contributing to Smart Network Monitoring Dashboard

Thank you for your interest in contributing to the Smart Network Monitoring Dashboard! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm/yarn
- Git
- VS Code (recommended)
- Basic knowledge of React, TypeScript, and Tailwind CSS

### Setting Up Your Development Environment

1. **Fork the repository** on GitHub
2. **Clone your fork locally**:
   ```bash
   git clone https://github.com/yourusername/smart-network-monitoring-dashboard.git
   cd smart-network-monitoring-dashboard
   ```
3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/originalowner/smart-network-monitoring-dashboard.git
   ```
4. **Install dependencies**:
   ```bash
   npm install
   ```
5. **Start the development server**:
   ```bash
   npm run dev
   ```

## 📋 Contribution Types

### 🐛 Bug Fixes
- Fix existing bugs or issues
- Improve error handling
- Enhance edge case coverage

### ✨ Feature Development
- Add new dashboard components
- Implement new visualization types
- Enhance user experience

### 📚 Documentation
- Improve README and guides
- Add code comments
- Create tutorials and examples

### 🔧 Performance Optimization
- Reduce bundle size
- Improve loading times
- Optimize rendering performance

## 🛠️ Development Workflow

### 1. Branch Creation
Create a feature branch from the main branch:
```bash
git checkout -b feature/your-feature-name
# or
git checkout -b bugfix/issue-description
```

### 2. Development Standards

#### Code Style
- Use **TypeScript** for all new files
- Follow **ESLint** and **Prettier** configurations
- Use **functional components** with hooks
- Implement **proper error boundaries**
- Follow the **existing naming conventions**

#### Component Guidelines
```typescript
// Example component structure
import React, { useState, useEffect, memo } from 'react';
import { ComponentProps } from '../types';

interface MyComponentProps {
  data: ComponentProps;
  onUpdate?: (value: string) => void;
}

export const MyComponent: React.FC<MyComponentProps> = memo(({ 
  data, 
  onUpdate 
}) => {
  const [state, setState] = useState<string>('');

  useEffect(() => {
    // Effect logic here
  }, [data]);

  return (
    <div className="bg-noc-surface p-4 rounded-lg">
      {/* Component content */}
    </div>
  );
});

MyComponent.displayName = 'MyComponent';
```

#### Styling Guidelines
- Use **Tailwind CSS** classes
- Follow the **NOC color scheme**
- Ensure **responsive design**
- Implement **dark theme compatibility**

```css
/* Use consistent spacing and colors */
.dashboard-card {
  @apply bg-noc-surface p-4 rounded-lg shadow-lg;
  @apply border border-noc-border/20;
  @apply hover:shadow-xl transition-shadow duration-200;
}
```

### 3. Testing Requirements

#### Unit Tests
```typescript
// Example test structure
import { render, screen, fireEvent } from '@testing-library/react';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('renders correctly with props', () => {
    const mockData = { /* test data */ };
    render(<MyComponent data={mockData} />);
    
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });

  it('handles user interactions', () => {
    const mockOnUpdate = jest.fn();
    render(<MyComponent data={mockData} onUpdate={mockOnUpdate} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(mockOnUpdate).toHaveBeenCalledWith('expected-value');
  });
});
```

#### Integration Tests
- Test component interactions
- Verify data flow between components
- Ensure proper error handling

### 4. Commit Standards

#### Commit Message Format
```
type(scope): description

[optional body]

[optional footer]
```

#### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

#### Examples
```bash
feat(dashboard): add real-time WebSocket integration
fix(alerts): resolve notification delivery issue
docs(readme): update installation instructions
style(components): apply consistent formatting
```

### 5. Pull Request Process

#### Before Submitting
1. **Run tests**: `npm run test`
2. **Check linting**: `npm run lint`
3. **Verify types**: `npm run type-check`
4. **Test build**: `npm run build`
5. **Update documentation** if needed

#### Pull Request Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Performance improvement

## Testing
- [ ] All existing tests pass
- [ ] New tests added for new functionality
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated
```

## 🎨 Design Guidelines

### User Experience Principles
1. **Clarity**: Information should be immediately understandable
2. **Consistency**: Follow established patterns and conventions
3. **Accessibility**: Support all users including those with disabilities
4. **Performance**: Maintain fast load times and smooth interactions

### Visual Design Standards
- **Colors**: Use the NOC color palette consistently
- **Typography**: Maintain hierarchy with proper font sizes
- **Spacing**: Follow 8px grid system
- **Animation**: Use subtle, purposeful animations

## 🐛 Bug Report Guidelines

### Information to Include
1. **Clear description** of the issue
2. **Steps to reproduce** the problem
3. **Expected behavior**
4. **Actual behavior**
5. **Environment details**:
   - Browser and version
   - Operating system
   - Node.js version
   - Screen resolution

### Bug Report Template
```markdown
**Bug Description**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected Behavior**
What you expected to happen.

**Screenshots**
If applicable, add screenshots.

**Environment**
- Browser: [e.g., Chrome 91.0]
- OS: [e.g., Windows 10]
- Node.js: [e.g., 16.14.0]
```

## ✨ Feature Request Guidelines

### Information to Include
1. **Problem statement**: What problem does this solve?
2. **Proposed solution**: How should it work?
3. **Alternatives considered**: What other solutions did you consider?
4. **Additional context**: Any other relevant information

## 📞 Getting Help

- 📧 **Email**: contributors@yourcompany.com
- 💬 **Discord**: [Development Channel](https://discord.gg/dev-channel)
- 📖 **Documentation**: [Developer Docs](https://docs.yourcompany.com/dev)
- 🎥 **Video Guides**: [YouTube Playlist](https://youtube.com/playlist/dev-guides)

## 🏆 Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes for significant contributions
- Annual contributor spotlight
- Conference speaker opportunities

Thank you for contributing to the Smart Network Monitoring Dashboard! 🎉